import fs from "node:fs";
import vm from "node:vm";

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync("story.js", "utf8"), sandbox);
const story = sandbox.window.STORY;
const queue = [{ nodeId: "intro", cycle: 1, flags: {}, clues: [], path: [] }];
const visited = new Set();
const endings = new Map();

const stateKey = state => JSON.stringify([
  state.nodeId,
  state.cycle,
  Object.keys(state.flags).filter(key => state.flags[key]).sort(),
  [...state.clues].sort()
]);

function applies(choice, flags) {
  return !choice.condition || !choice.condition.flag || Boolean(flags[choice.condition.flag]);
}

function applyEffect(state, choice) {
  const flags = { ...state.flags };
  const clues = [...state.clues];
  if (choice.effect?.flag) flags[choice.effect.flag] = true;
  if (choice.effect?.clue && !clues.includes(choice.effect.clue)) clues.push(choice.effect.clue);
  return { flags, clues };
}

function ending(flags, clues) {
  if (clues.length >= 5 && flags.foundControl && flags.hasAddress) return "dawn";
  if (flags.trustedLev || flags.talkedMira) return "witness";
  return "loop";
}

while (queue.length) {
  const state = queue.shift();
  const key = stateKey(state);
  if (visited.has(key)) continue;
  visited.add(key);
  const node = story.nodes[state.nodeId];
  if (!node) throw new Error(`Missing node ${state.nodeId}`);

  for (const choice of node.choices || []) {
    if (!applies(choice, state.flags)) continue;
    const effects = applyEffect(state, choice);
    const path = [...state.path, `${state.nodeId}:${choice.id}`];
    if (choice.target === "cycle-reset") {
      if (state.cycle >= 3) endings.set(ending(effects.flags, effects.clues), path);
      else queue.push({ nodeId: "intro", cycle: state.cycle + 1, ...effects, path });
    } else queue.push({ nodeId: choice.target, cycle: state.cycle, ...effects, path });
  }

  // The reader button is an intentional soft checkpoint. It keeps clues and moves the morning on.
  if (state.cycle < 3) queue.push({ nodeId: "intro", cycle: state.cycle + 1, flags: state.flags, clues: state.clues, path: [...state.path, `cycle:${state.cycle}->${state.cycle + 1}`] });
  else endings.set(ending(state.flags, state.clues), [...state.path, "finish-loop"]);
}

const required = ["dawn", "witness", "loop"];
const missing = required.filter(id => !endings.has(id));
if (missing.length) {
  console.error(`unreachable endings: ${missing.join(", ")}`);
  process.exit(1);
}
console.log(`progression ok: ${visited.size} states, endings reachable: ${required.join(", ")}`);
