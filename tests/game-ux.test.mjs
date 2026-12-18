import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { build } from "esbuild";

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};
storage.set(
  "aeub-game-storage-v1",
  JSON.stringify({
    state: {
      settings: {
        categoryIds: ["general"],
        wordSource: "SYSTEM",
        customWords: [],
        spiesCount: 1,
      },
    },
    version: 0,
  }),
);
const compiled = await build({
  stdin: {
    contents:
      'export { useGameStore } from "./src/store/gameStore"; export { isCorrectSpyGuess } from "./src/lib/spyGuess"; export { bindRolePrivacyEvents } from "./src/lib/rolePrivacy"; export { createTapRouter } from "./src/lib/tapAction";',
    resolveDir: process.cwd(),
    loader: "ts",
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const {
  useGameStore: store,
  isCorrectSpyGuess,
  bindRolePrivacyEvents,
  createTapRouter,
} = await import(
  `data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`
);
const migratedGuessDefault = store.getState().settings.spyGuessEnabled;
beforeEach(() => store.setState(store.getInitialState(), true));

test("existing saved settings receive the new optional-rule default", () => {
  assert.equal(migratedGuessDefault, false);
});
test("name entry rejects empty/duplicate names; undo restores original order and id", () => {
  store.getState().addPlayer(" A ");
  store.getState().addPlayer("B");
  store.getState().addPlayer("C");
  store.getState().addPlayer("a");
  store.getState().addPlayer("  ");
  const player = store.getState().players[1];
  store.getState().removePlayer(player.id);
  store.getState().restorePlayer(player, 1);
  assert.deepEqual(
    store.getState().players.map((p) => p.name),
    ["A", "B", "C"],
  );
  assert.equal(store.getState().players[1].id, player.id);
  store.getState().restorePlayer(player, 1);
  assert.equal(store.getState().players.length, 3);
});
test("privacy lock hides the role without advancing or changing the word", () => {
  store.setState({
    phase: "REVEAL",
    currentPlayerIndex: 2,
    currentWord: "secret",
  });
  store.getState().hidePrivateRole();
  assert.equal(store.getState().phase, "HANDOVER");
  assert.equal(store.getState().currentPlayerIndex, 2);
  assert.equal(store.getState().currentWord, "secret");
  assert.equal(store.getState().roleHiddenForPrivacy, true);
  store.setState({ phase: "PLAYING", roleHiddenForPrivacy: false });
  store.getState().hidePrivateRole();
  assert.equal(store.getState().phase, "PLAYING");
});
test("spy guess accepts either language, spacing/case/punctuation and Kurdish glyph variants", () => {
  assert.equal(
    isCorrectSpyGuess(" REAL-MADRID! ", {
      ku: "ڕیاڵ مەدرید",
      en: "Real Madrid",
    }),
    true,
  );
  assert.equal(isCorrectSpyGuess("كيك", "کیک"), true);
  assert.equal(isCorrectSpyGuess("barca", "Real Madrid"), false);
  assert.equal(isCorrectSpyGuess("...", "..."), false);
});

test("backgrounding, focus loss and page exit conceal the role; listeners are cleaned up", () => {
  const page = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    hidden: false,
  });
  const view = new EventTarget();
  const stop = bindRolePrivacyEvents(
    () => store.getState().hidePrivateRole(),
    page,
    view,
  );
  store.setState({ phase: "REVEAL", currentPlayerIndex: 1 });
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(store.getState().phase, "REVEAL");
  page.visibilityState = "hidden";
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(store.getState().phase, "HANDOVER");
  assert.equal(store.getState().currentPlayerIndex, 1);
  for (const event of ["blur", "pagehide"]) {
    store.setState({ phase: "REVEAL" });
    view.dispatchEvent(new Event(event));
    assert.equal(store.getState().phase, "HANDOVER");
  }
  stop();
  store.setState({ phase: "REVEAL" });
  view.dispatchEvent(new Event("blur"));
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(store.getState().phase, "REVEAL");
});
test("guess is optional, requires a nonempty answer, and ends the round only once", () => {
  store.setState({ phase: "PLAYING", currentWord: "secret" });
  store.getState().finishWithSpyGuess("secret");
  assert.equal(store.getState().phase, "PLAYING");
  store.setState({ roundSpyGuessEnabled: true });
  store.getState().finishWithSpyGuess(" ");
  assert.equal(store.getState().phase, "PLAYING");
  store.getState().finishWithSpyGuess(" Secret! ");
  assert.equal(store.getState().phase, "RESULT");
  assert.equal(store.getState().spyGuessCorrect, true);
  store.getState().finishWithSpyGuess("wrong");
  assert.equal(store.getState().spyGuess, "Secret!");
});
test("wrong guess is recorded and replay resets round state while retaining the optional rule", () => {
  store.setState({
    phase: "PLAYING",
    roundSpyGuessEnabled: true,
    currentWord: "secret",
  });
  store.getState().finishWithSpyGuess("wrong");
  assert.equal(store.getState().spyGuessCorrect, false);
  store.getState().resetToLobby();
  for (const name of ["A", "B", "C"]) store.getState().addPlayer(name);
  store.getState().setSettings({ spyGuessEnabled: true });
  store.getState().startGame();
  assert.equal(store.getState().phase, "HANDOVER");
  assert.equal(store.getState().roundSpyGuessEnabled, true);
  assert.equal(store.getState().spyGuess, null);
  assert.equal(store.getState().spyGuessCorrect, null);
  const persisted = JSON.parse(storage.get("aeub-game-storage-v1")).state;
  assert.equal(persisted.settings.spyGuessEnabled, true);
  assert.equal("currentWord" in persisted, false);
  assert.equal("spyGuess" in persisted, false);
});
test("tap router triggers single tap after delay, double tap immediately, and flushes prior key", async () => {
  const events = [];
  const router = createTapRouter(
    (key) => events.push(`single:${key}`),
    (key) => events.push(`double:${key}`),
    35,
  );
  router.tap("Ali");
  router.tap("Ali");
  assert.deepEqual(events, ["double:Ali"]);
  router.tap("Sara");
  router.tap("Zana");
  assert.deepEqual(events, ["double:Ali", "single:Sara"]);
  await new Promise((resolve) => setTimeout(resolve, 55));
  assert.deepEqual(events, ["double:Ali", "single:Sara", "single:Zana"]);
});
