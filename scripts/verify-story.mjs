import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync("story.js", "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const story = sandbox.window.STORY;
const nodeIds = new Set(Object.keys(story.nodes));
const lineIds = new Set();
let errors = [];

for (const [characterId, character] of Object.entries(story.characters)) {
  if (!character.portrait) continue;
  if (!fs.existsSync(character.portrait)) errors.push(`${characterId} missing portrait ${character.portrait}`);
  for (const [expression, path] of Object.entries(character.expressions || {})) {
    if (!fs.existsSync(path)) errors.push(`${characterId} missing ${expression} sprite ${path}`);
  }
}

for (const [nodeId, node] of Object.entries(story.nodes)) {
  if (!node.lines?.length) errors.push(`${nodeId} has no lines`);
  for (const line of node.lines || []) {
    if (lineIds.has(line.id)) errors.push(`duplicate line id ${line.id}`);
    lineIds.add(line.id);
    if (!story.characters[line.speaker]) errors.push(`${line.id} references missing speaker ${line.speaker}`);
  }
  for (const choice of node.choices || []) {
    if (choice.target !== "cycle-reset" && !nodeIds.has(choice.target)) errors.push(`${nodeId}/${choice.id} targets missing ${choice.target}`);
  }
}

const reachable = new Set(["intro"]);
const queue = ["intro"];
while (queue.length) {
  const nodeId = queue.shift();
  for (const choice of story.nodes[nodeId].choices || []) {
    if (choice.target !== "cycle-reset" && !reachable.has(choice.target)) { reachable.add(choice.target); queue.push(choice.target); }
  }
}
for (const id of nodeIds) if (!reachable.has(id)) errors.push(`unreachable node ${id}`);

const allClues = new Set();
for (const node of Object.values(story.nodes)) for (const choice of node.choices || []) if (choice.effect?.clue) allClues.add(choice.effect.clue);
if (allClues.size < 5) errors.push(`only ${allClues.size} unique clues available`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`story ok: ${nodeIds.size} nodes, ${lineIds.size} stable lines, ${allClues.size} clues, ${Object.keys(story.endings).length} endings`);
