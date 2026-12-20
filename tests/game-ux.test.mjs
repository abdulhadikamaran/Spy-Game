import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { build } from "esbuild";

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};
storage.set("aeub-game-storage-v1", JSON.stringify({
  state: { settings: {
    categoryIds: ["general"], wordSource: "SYSTEM", customWords: [],
    spiesCount: 1, spyGuessEnabled: true,
  } },
  version: 0,
}));
const compiled = await build({
  stdin: {
    contents: 'export { useGameStore } from "./src/store/gameStore"; export { bindRolePrivacyEvents } from "./src/lib/rolePrivacy";',
    resolveDir: process.cwd(), loader: "ts",
  },
  bundle: true, write: false, platform: "node", format: "esm",
});
const { useGameStore: store, bindRolePrivacyEvents } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`
);
const migratedSettings = store.getState().settings;
beforeEach(() => store.setState(store.getInitialState(), true));

test("old saved settings discard the removed guess rule", () => {
  assert.equal("spyGuessEnabled" in migratedSettings, false);
  assert.deepEqual(migratedSettings.categoryIds, ["general"]);
});

test("name entry rejects duplicates and undo restores order and id", () => {
  for (const name of [" A ", "B", "C", "a", "  "]) store.getState().addPlayer(name);
  const player = store.getState().players[1];
  store.getState().removePlayer(player.id);
  store.getState().restorePlayer(player, 1);
  assert.deepEqual(store.getState().players.map((p) => p.name), ["A", "B", "C"]);
  assert.equal(store.getState().players[1].id, player.id);
  store.getState().restorePlayer(player, 1);
  assert.equal(store.getState().players.length, 3);
});

test("privacy lock hides the role without advancing", () => {
  store.setState({ phase: "REVEAL", currentPlayerIndex: 2, currentWord: "secret" });
  store.getState().hidePrivateRole();
  assert.equal(store.getState().phase, "HANDOVER");
  assert.equal(store.getState().currentPlayerIndex, 2);
  assert.equal(store.getState().currentWord, "secret");
  assert.equal(store.getState().roleHiddenForPrivacy, true);
  store.setState({ phase: "PLAYING", roleHiddenForPrivacy: false });
  store.getState().hidePrivateRole();
  assert.equal(store.getState().phase, "PLAYING");
});

test("backgrounding and focus loss conceal the role; listeners are cleaned up", () => {
  const page = Object.assign(new EventTarget(), { visibilityState: "visible", hidden: false });
  const view = new EventTarget();
  const stop = bindRolePrivacyEvents(() => store.getState().hidePrivateRole(), page, view);
  store.setState({ phase: "REVEAL", currentPlayerIndex: 1 });
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(store.getState().phase, "REVEAL");
  page.visibilityState = "hidden";
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(store.getState().phase, "HANDOVER");
  for (const event of ["blur", "pagehide"]) {
    store.setState({ phase: "REVEAL" });
    view.dispatchEvent(new Event(event));
    assert.equal(store.getState().phase, "HANDOVER");
  }
  stop();
  store.setState({ phase: "REVEAL" });
  view.dispatchEvent(new Event("blur"));
  assert.equal(store.getState().phase, "REVEAL");
});

test("rounds remember recent names without persisting the current word", () => {
  for (const name of ["A", "B", "C"]) store.getState().addPlayer(name);
  store.getState().startGame();
  assert.equal(store.getState().phase, "HANDOVER");
  const persisted = JSON.parse(storage.get("aeub-game-storage-v1")).state;
  assert.deepEqual(persisted.recentPlayers, ["A", "B", "C"]);
  assert.equal("currentWord" in persisted, false);
});

test("adding and deleting recent names leaves active players intact", () => {
  store.setState({ recentPlayers: ["Ali", "Sara"] });
  store.getState().addPlayer("Ali");
  store.getState().removeRecentPlayer("Sara");
  assert.deepEqual(store.getState().recentPlayers, ["Ali"]);
  assert.deepEqual(store.getState().players.map((p) => p.name), ["Ali"]);
});

test("startGame clamps spies and resets exhausted word history", () => {
  for (const name of ["A", "B", "C", "D", "E"]) store.getState().addPlayer(name);
  store.getState().setSettings({ categoryIds: ["animals"], wordSource: "SYSTEM", spiesCount: 0 });
  store.getState().startGame();
  assert.equal(store.getState().players.filter((p) => p.isImposter).length, 1);
  store.getState().updatePack("animals", ["onlyword"]);
  store.setState({ phase: "LOBBY", usedWords: { animals: ["onlyword", "stale"] } });
  store.getState().startGame();
  assert.deepEqual(store.getState().usedWords.animals, ["onlyword"]);
  store.getState().resetToLobby();
  assert.equal(store.getState().players.some((p) => p.isImposter), false);
});

test("custom words are deduplicated and phase actions are guarded", () => {
  for (const word of [" ", " Apple ", "apple"]) store.getState().addCustomWord(word);
  assert.deepEqual(store.getState().settings.customWords, ["Apple"]);
  store.getState().revealCurrentRole();
  store.getState().revealResults();
  assert.equal(store.getState().phase, "LOBBY");
  store.setState({ phase: "HANDOVER" });
  store.getState().revealCurrentRole();
  assert.equal(store.getState().phase, "REVEAL");
  store.setState({ phase: "PLAYING" });
  store.getState().revealResults();
  assert.equal(store.getState().phase, "RESULT");
});
