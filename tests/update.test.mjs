import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";

const compiled = await build({
  stdin: {
    contents: 'export { useUpdateStore } from "./src/store/updateStore";',
    resolveDir: process.cwd(),
    loader: "ts",
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});

const { useUpdateStore: store } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`
);

beforeEach(() => {
  store.setState(store.getInitialState(), true);
});

test("unsupported or unregistered environment shows status without crashing", async () => {
  const ok = await store.getState().checkForUpdate();
  assert.equal(ok, false);
  assert.notEqual(store.getState().status, "");
  assert.equal(store.getState().checking, false);
});

test("waiting worker enables updateAvailable and applyUpdate sends SKIP_WAITING once", async () => {
  const messages = [];
  const waiting = {
    state: "installed",
    postMessage: (msg) => messages.push(msg),
  };
  store.getState().setSupported(true);
  store.getState().setRegistration({
    waiting,
    installing: null,
    update: async () => {},
  });
  assert.equal(store.getState().updateAvailable, true);
  assert.equal(await store.getState().applyUpdate(), true);
  assert.equal(await store.getState().applyUpdate(), false);
  assert.deepEqual(messages, [{ type: "SKIP_WAITING" }]);
  assert.equal(store.getState().applying, true);
});

test("checkForUpdate reports up-to-date when no new worker is found", async () => {
  store.getState().setSupported(true);
  store.getState().setRegistration({
    waiting: null,
    installing: null,
    update: async () => {},
  });
  const found = await store.getState().checkForUpdate();
  assert.equal(found, false);
  assert.equal(store.getState().updateAvailable, false);
  assert.equal(store.getState().checking, false);
  assert.equal(store.getState().status, "ئەپەکە لەسەر کۆتا وەشانە.");
});

test("checkForUpdate waits for installing worker and applies when requested", async () => {
  const messages = [];
  let listeners = [];
  const worker = {
    state: "installing",
    postMessage: (msg) => messages.push(msg),
    addEventListener: (_type, fn) => listeners.push(fn),
    removeEventListener: (_type, fn) => {
      listeners = listeners.filter((l) => l !== fn);
    },
  };
  const reg = {
    waiting: null,
    installing: null,
    update: async () => {
      reg.installing = worker;
      setTimeout(() => {
        worker.state = "installed";
        reg.installing = null;
        reg.waiting = worker;
        for (const fn of listeners) fn();
      }, 15);
    },
  };
  store.getState().setSupported(true);
  store.getState().setRegistration(reg);
  const found = await store.getState().checkForUpdate({ applyWhenReady: true });
  assert.equal(found, true);
  assert.equal(store.getState().updateAvailable, true);
  assert.equal(store.getState().applying, true);
  assert.deepEqual(messages, [{ type: "SKIP_WAITING" }]);
});

test("checkForUpdate handles network failure cleanly", async () => {
  store.getState().setSupported(true);
  store.getState().setRegistration({
    waiting: null,
    installing: null,
    update: async () => {
      throw new Error("offline");
    },
  });
  const found = await store.getState().checkForUpdate();
  assert.equal(found, false);
  assert.equal(store.getState().checking, false);
  assert.notEqual(store.getState().status, "");
});

test("service worker waits for SKIP_WAITING message before activating", async () => {
  const sw = await readFile("public/sw.js", "utf8");
  assert(sw.includes("SKIP_WAITING"));
  const installBlock = sw.slice(
    sw.indexOf("addEventListener('install'"),
    sw.indexOf("addEventListener('message'"),
  );
  assert.equal(installBlock.includes("skipWaiting"), false);
});

test("setRegistration with hasController=false does not flag updateAvailable", () => {
  store.getState().setSupported(true);
  store.getState().setRegistration(
    {
      waiting: { state: "installed", postMessage: () => {} },
      installing: null,
      update: async () => {},
    },
    false,
  );
  assert.equal(store.getState().updateAvailable, false);
});
