import { createScene } from "./renderer.js";

const SAVE_KEY = "last-haven-save-v1";
const canvas = document.querySelector("#scene");
const supplyCount = document.querySelector("#supply-count");
const levelCount = document.querySelector("#level-count");
const missionTitle = document.querySelector("#mission-title");
const missionCopy = document.querySelector("#mission-copy");
const ability = document.querySelector("#ability");
const gatherButton = document.querySelector("#gather");
const gatherCopy = document.querySelector("#gather-copy");
const upgradeButton = document.querySelector("#upgrade");
const upgradeCopy = document.querySelector("#upgrade-copy");
const rescueButton = document.querySelector("#rescue");
const rescueCopy = document.querySelector("#rescue-copy");
const notice = document.querySelector("#notice");
const errorMessage = document.querySelector("#error");

async function start() {
  const response = await fetch("./game.wasm");
  if (!response.ok) {
    throw new Error(`Could not load game.wasm (${response.status}). Build the Blood module first.`);
  }

  const bytes = await response.arrayBuffer();
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const game = instance.exports;
  const requiredExports = [
    "game_new",
    "game_supplies",
    "game_shelter_level",
    "game_survivor_saved",
    "game_gather",
    "game_upgrade_cost",
    "game_can_upgrade",
    "game_upgrade",
    "game_can_rescue",
    "game_rescue",
  ];

  for (const name of requiredExports) {
    if (typeof game[name] !== "function") {
      throw new Error(`The Blood module is missing export ${name}. Rebuild game.wasm.`);
    }
  }

  const stored = localStorage.getItem(SAVE_KEY);
  let state = stored === null ? game.game_new() : BigInt(stored);
  const level = game.game_shelter_level(state);
  const supplies = game.game_supplies(state);
  if (level < 1n || level > 4n || supplies > 65535n) {
    throw new Error("The saved game state is invalid. Clear the last-haven-save-v1 browser storage key to restart.");
  }

  const scene = createScene(canvas);

  function saveState(next) {
    state = next;
    localStorage.setItem(SAVE_KEY, state.toString());
    updateHud();
  }

  function updateHud() {
    const currentSupplies = game.game_supplies(state);
    const currentLevel = game.game_shelter_level(state);
    const survivorSaved = game.game_survivor_saved(state);

    supplyCount.textContent = currentSupplies.toString();
    levelCount.textContent = currentLevel.toString();
    gatherCopy.textContent = survivorSaved ? "+5 supplies" : "+3 supplies";
    upgradeCopy.textContent = currentLevel >= 4n
      ? "Shelter complete"
      : `Cost: ${game.game_upgrade_cost(state).toString()} supplies`;
    upgradeButton.disabled = !game.game_can_upgrade(state);
    rescueButton.disabled = !game.game_can_rescue(state);
    rescueCopy.textContent = survivorSaved
      ? "Scout's Signal unlocked"
      : currentLevel < 2n
        ? "Unlock at level 2"
        : "Cost: 5 supplies";

    if (survivorSaved) {
      missionTitle.textContent = "A scout has joined you.";
      missionCopy.textContent = "The shelter is growing stronger with every supply run.";
      ability.hidden = false;
      ability.textContent = "SCOUT'S SIGNAL - Scavenging now finds +2 extra supplies.";
    } else if (currentLevel >= 2n) {
      missionTitle.textContent = "Someone is waiting nearby.";
      missionCopy.textContent = "Gather 5 supplies to rescue the scout and unlock a stronger supply run.";
      ability.hidden = true;
    } else {
      missionTitle.textContent = "Make this place safe.";
      missionCopy.textContent = "Gather 6 supplies to reinforce the watchtower and open a rescue route.";
      ability.hidden = true;
    }

    scene.setShelter(Number(currentLevel), survivorSaved);
  }

  gatherButton.addEventListener("click", () => {
    const before = game.game_supplies(state);
    saveState(game.game_gather(state));
    const after = game.game_supplies(state);
    notice.textContent = `Scavenged ${after - before} supplies.`;
  });

  upgradeButton.addEventListener("click", () => {
    const next = game.game_upgrade(state);
    if (next !== state) {
      saveState(next);
      notice.textContent = `Shelter upgraded to level ${game.game_shelter_level(state)}.`;
    }
  });

  rescueButton.addEventListener("click", () => {
    const next = game.game_rescue(state);
    if (next !== state) {
      saveState(next);
      notice.textContent = "Scout Rowan is safe. Their signal improves every supply run.";
    }
  });

  updateHud();
}

start().catch((error) => {
  console.error(error);
  errorMessage.hidden = false;
  errorMessage.textContent = `The game could not start: ${error.message}`;
});
