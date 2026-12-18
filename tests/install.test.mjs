import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { build } from "esbuild";
import sharp from "sharp";
import { readFile } from "node:fs/promises";

const memory = new Map();
globalThis.localStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: (key) => memory.delete(key),
};
// Existing users keep their explicit choice when the default changes.
memory.set(
  "sixur-preferences-v1",
  JSON.stringify({ state: { theme: "current" }, version: 0 }),
);
const built = await build({
  stdin: {
    contents:
      'export * from "./src/store/installStore"; export { usePreferences } from "./src/store/preferencesStore";',
    resolveDir: process.cwd(),
    loader: "ts",
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const {
  detectInstallPlatform,
  shouldOfferInstallGuide,
  useInstallStore: store,
  usePreferences,
} = await import(
  `data:text/javascript;base64,${Buffer.from(built.outputFiles[0].text).toString("base64")}`
);
const existingTheme = usePreferences.getState().theme;
beforeEach(() => {
  memory.clear();
  store.setState(store.getInitialState(), true);
});

test("Warm Obsidian is the default; an existing saved theme is preserved", () => {
  assert.equal(usePreferences.getInitialState().theme, "obsidian");
  assert.equal(existingTheme, "current");
});
test("detects Android, iPhone and desktop-mode iPad without treating a Mac as iPad", () => {
  assert.equal(
    detectInstallPlatform("Mozilla Android Chrome", "Linux", 5),
    "android",
  );
  assert.equal(
    detectInstallPlatform("Mozilla iPhone Safari", "iPhone", 5),
    "ios",
  );
  assert.equal(
    detectInstallPlatform("Mozilla Macintosh Safari", "MacIntel", 5),
    "ios",
  );
  assert.equal(
    detectInstallPlatform("Mozilla Macintosh Safari", "MacIntel", 0),
    "desktop",
  );
});
test("automatic prompt shows every visit until installed or dismissed for the session; Android requires deferred event", () => {
  assert.equal(
    shouldOfferInstallGuide("android", false, false, false, false, true),
    true,
  );
  assert.equal(
    shouldOfferInstallGuide("android", false, false, false, false, false),
    false,
  );
  assert.equal(
    shouldOfferInstallGuide("ios", false, false, false, false, false),
    true,
  );
  for (const args of [
    ["desktop", false, false, false, false, true],
    ["android", true, false, false, false, true],
    ["ios", false, true, false, false, false],
    ["ios", false, false, true, false, false],
    ["ios", false, false, false, true, false],
  ])
    assert.equal(shouldOfferInstallGuide(...args), false);
  store.getState().openGuide();
  assert.equal(store.getState().guideOpen, true);
  assert.equal(store.getState().dismissed, false);
  store.getState().closeGuide();
  assert.equal(store.getState().guideOpen, false);
  assert.equal(store.getState().dismissed, true);
  assert.equal(memory.has("sixur-install-guide-seen-v1"), false);
  store.getState().openGuide();
  assert.equal(store.getState().guideOpen, true); // Manual Settings entry remains available.
});
test("native installation requires a captured event and consumes it only once", async () => {
  await store.getState().install();
  assert.equal(store.getState().busy, false);
  let calls = 0;
  store.setState({
    guideOpen: true,
    deferred: {
      prompt: async () => {
        calls++;
      },
      userChoice: Promise.resolve({ outcome: "accepted" }),
    },
  });
  await store.getState().install();
  await store.getState().install();
  assert.equal(calls, 1);
  assert.equal(store.getState().guideOpen, false);
  assert.equal(store.getState().deferred, null);
});
test("dismissal and prompt errors preserve manual instructions; installation closes the guide", async () => {
  store.setState({
    guideOpen: true,
    deferred: {
      prompt: async () => {},
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    },
  });
  await store.getState().install();
  assert.equal(store.getState().guideOpen, true);
  assert.notEqual(store.getState().message, "");
  store.setState({
    deferred: {
      prompt: async () => {
        throw new Error("not supported");
      },
      userChoice: Promise.resolve({ outcome: "dismissed" }),
    },
  });
  await store.getState().install();
  assert.equal(store.getState().busy, false);
  assert.notEqual(store.getState().message, "");
  store.getState().markInstalled();
  store.getState().openGuide();
  assert.equal(store.getState().guideOpen, false);
  assert.equal(store.getState().installed, true);
});
test("manifest icons match their declared size and provide a distinct opaque maskable icon", async () => {
  const manifest = JSON.parse(await readFile("public/manifest.json", "utf8"));
  assert.equal(manifest.theme_color, "#0d0b09");
  assert.equal(manifest.id, "/");
  for (const icon of manifest.icons) {
    const metadata = await sharp(`public${icon.src}`).metadata();
    assert.equal(`${metadata.width}x${metadata.height}`, icon.sizes);
    const { data, info } = await sharp(`public${icon.src}`)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    for (let i = 3; i < data.length; i += info.channels)
      assert.equal(data[i], 255);
  }
  assert(
    manifest.icons.some(
      (icon) => icon.purpose === "maskable" && icon.src.includes("maskable"),
    ),
  );
  const apple = await sharp("public/apple-touch-icon.png").metadata();
  assert.equal(apple.width, 180);
  assert.equal(apple.height, 180);
});
