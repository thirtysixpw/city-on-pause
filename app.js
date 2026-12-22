const SAVE_KEY = "city-on-pause-save-v2";
const SAVE_VERSION = 2;
const MAX_BACKLOG = 200;

const defaultState = () => ({
  version: SAVE_VERSION,
  nodeId: "intro",
  lineIndex: 0,
  cycle: 1,
  variables: { flags: {}, clues: [] },
  seenText: [],
  history: [],
  settings: { textSpeed: 0, autoForward: false, skipRead: true },
  ending: null
});

let state = loadState();
let revealTimer = null;
let autoTimer = null;
let revealed = false;
let activeLineId = null;
let toastTimer = null;

const $ = (id) => document.getElementById(id);
const startScreen = $("start-screen");

function hasSavedProgress() {
  return Boolean(state.history.length || state.cycle > 1 || state.lineIndex > 0 || state.nodeId !== "intro" || state.ending);
}

function closeStartScreen() {
  if (!startScreen) return;
  startScreen.classList.add("is-hidden");
  startScreen.setAttribute("aria-hidden", "true");
  document.body.classList.remove("start-locked");
  window.setTimeout(() => $("advance-line")?.focus(), 0);
}

function configureStartScreen() {
  if (!startScreen) return;
  startScreen.setAttribute("aria-hidden", "false");
  document.body.classList.add("start-locked");
  $("start-continue").hidden = !hasSavedProgress();
  window.setTimeout(() => $(hasSavedProgress() ? "start-continue" : "start-new")?.focus(), 0);
}

function toast(message) {
  const element = $("toast");
  if (!element) return;
  element.textContent = message;
  element.classList.add("show");
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => element.classList.remove("show"), 2200);
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!saved || saved.version !== SAVE_VERSION) return defaultState();
    return { ...defaultState(), ...saved, variables: { flags: {}, clues: [], ...(saved.variables || {}) }, settings: { ...defaultState().settings, ...(saved.settings || {}) } };
  } catch { return defaultState(); }
}

function persist(showToast = false) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  $("save-status").textContent = "Сохранено локально";
  if (showToast) toast("Прогресс сохранён");
}

function currentNode() { return window.STORY.nodes[state.nodeId]; }
function currentLine() { return currentNode()?.lines[state.lineIndex]; }
function seen(id) { return state.seenText.includes(id); }

function saveLineToHistory(line) {
  const last = state.history[state.history.length - 1];
  if (last?.id === line.id) return;
  state.history.push({ id: line.id, speaker: window.STORY.characters[line.speaker]?.name || line.speaker, text: line.text });
  if (state.history.length > MAX_BACKLOG) state.history = state.history.slice(-MAX_BACKLOG);
}

function applyEffect(effect = {}) {
  if (effect.flag) state.variables.flags[effect.flag] = true;
  if (effect.clue && !state.variables.clues.includes(effect.clue)) {
    state.variables.clues.push(effect.clue);
    toast("Новая зацепка сохранена");
  }
}

function conditionPasses(condition) {
  if (!condition) return true;
  if (condition.flag) return Boolean(state.variables.flags[condition.flag]);
  return true;
}

function loopCopy() {
  const flags = state.variables.flags;
  const clues = state.variables.clues.length;
  if (state.cycle === 1) {
    if (!clues) return "Первый проход. Часы, телефон и маршрут оставляют следы, если идти за ними внимательно.";
    if (flags.hasAddress && !flags.foundControl) return "Адрес найден. Схема за мастерской должна связать разрозненные следы.";
    if (clues >= 3) return `Первый проход. Уже ${clues} следа складываются в маршрут, но утро ещё не договорило.`;
    return `Первый проход. Найдено ${clues} следа. Следующий разговор может связать их.`;
  }
  if (state.cycle === 2) {
    if (flags.foundControl && clues >= 5) return "Второй проход. Все линии уже сходились в одном месте. Теперь важно понять, что изменилось в людях.";
    if (clues >= 4) return "Второй проход. Почти весь маршрут собран. Один разговор всё ещё может изменить утро.";
    if (flags.talkedMira || flags.trustedLev) return "Второй проход. Люди начинают помнить больше, чем должны. Сравните их слова.";
    return "Второй проход. Память стала маршрутом. Проверьте места, которые в прошлый раз прошли мимо.";
  }
  if (flags.foundControl && clues >= 5) return "Третий проход. Все линии сходятся в знакомом месте. Осталось принять решение.";
  return `Третий проход. Последний маршрут складывается из ${clues} сохранённых следов.`;
}

function visitedLocationCount() {
  const locations = new Set();
  for (const item of state.history) {
    for (const node of Object.values(window.STORY.nodes)) {
      if (node.lines?.some(line => line.id === item.id)) locations.add(node.locationId);
    }
  }
  return locations.size;
}

function journeyProgress() {
  const flags = state.variables.flags;
  const clues = state.variables.clues.length;
  if (flags.foundControl) return "Состояние маршрута: узел найден";
  if (flags.hasAddress || flags.knowsWorkshop || clues >= 3) return "Состояние маршрута: направление найдено";
  if (clues > 0) return "Состояние маршрута: первый след сохранён";
  return "Состояние маршрута: первый след";
}

function render() {
  if (state.ending) return renderEnding();
  const node = currentNode();
  if (!node) return renderEnding();
  const line = currentLine();
  const character = window.STORY.characters[line.speaker] || window.STORY.characters.nika;
  activeLineId = line.id;
  $("scene-kicker").textContent = `${node.location} · ${node.time}`;
  $("scene-frame").dataset.location = node.locationId || "square";
  $("scene-title").textContent = node.title;
  $("scene-atmosphere").textContent = node.atmosphere;
  $("speaker-label").textContent = character.name;
  $("dialogue-count").textContent = `Строка ${String(state.history.length + 1).padStart(3, "0")}`;
  $("map-time").textContent = node.time;
  $("loop-number").textContent = `${String(state.cycle).padStart(2, "0")} / 03`;
  $("loop-progress").style.width = `${Math.min(100, state.cycle / 3 * 100)}%`;
  $("loop-copy").textContent = loopCopy();
  $("finish-loop").textContent = state.cycle < 3 ? "Сохранить следы и продолжить" : "Довести утро до конца";
  $("finish-loop").title = "Перезапуск сохранит собранные следы и решения";
  renderCharacters(node.characters, node, line);
  renderMemory();
  renderLocations(node.locationId);
  renderLine(line);
  $("journey-progress").textContent = journeyProgress();
  $("map-progress").textContent = `Маршрут открыт на ${visitedLocationCount()} из 4 мест`;
}

function renderCharacters(characterIds, node = {}, line = {}) {
  const stage = $("character-stage");
  const visibleCharacterIds = characterIds.filter(id => window.STORY.characters[id]?.portrait);
  stage.dataset.count = String(visibleCharacterIds.length);
  stage.replaceChildren(...visibleCharacterIds.map(id => {
    const character = window.STORY.characters[id];
    const expression = id === line.speaker ? (line.expression || node.expressions?.[id] || "neutral") : (node.expressions?.[id] || "neutral");
    const image = document.createElement("img"); image.className = "character-portrait"; image.src = character.expressions?.[expression] || character.portrait; image.alt = `${character.name}, ${character.role}, ${expression}`; image.dataset.tone = character.tone; image.dataset.expression = expression; return image;
  }));
}

function renderLocations(locationId) {
  document.querySelectorAll(".location").forEach((item) => item.classList.toggle("active", item.dataset.location === locationId));
}

function renderMemory() {
  const clues = state.variables.clues;
  $("memory-count").textContent = `${clues.length} ${clues.length === 1 ? "факт" : "фактов"}`;
  $("journal-empty").hidden = clues.length > 0;
  $("journal-list").replaceChildren(...clues.map((clue) => { const item = document.createElement("li"); item.textContent = clue; return item; }));
}

function renderLine(line) {
  clearTimers();
  revealed = false;
  $("choices").replaceChildren();
  $("advance-line").hidden = false;
  $("advance-line").textContent = "Далее";
  const wasSeen = seen(line.id);
  $("skip-line").disabled = !wasSeen || !state.settings.skipRead;
  $("dialogue-text").textContent = "";
  const speed = Number(state.settings.textSpeed);
  if (speed === 0 || wasSeen) {
    revealFull(line);
    return;
  }
  const chars = Array.from(line.text); let index = 0;
  revealTimer = window.setInterval(() => {
    index += 1; $("dialogue-text").textContent = chars.slice(0, index).join("");
    if (index >= chars.length) { clearTimers(); finishReveal(line); }
  }, speed);
}

function revealFull(line) { $("dialogue-text").textContent = line.text; finishReveal(line); }

function finishReveal(line) {
  if (revealed || line.id !== activeLineId) return;
  revealed = true;
  if (!seen(line.id)) state.seenText.push(line.id);
  saveLineToHistory(line); persist(false); renderChoices();
  if (state.settings.autoForward && state.lineIndex < currentNode().lines.length - 1) autoTimer = window.setTimeout(advance, autoDelay(line.text));
}

function autoDelay(text) { return Math.max(900, Math.min(5000, 800 + text.length * 22)); }

function renderChoices() {
  if (!revealed) return;
  const node = currentNode();
  if (state.lineIndex < node.lines.length - 1) return;
  const choices = (node.choices || []).filter(choice => conditionPasses(choice.condition));
  $("choices").replaceChildren(...choices.map(choiceButton));
  $("advance-line").hidden = choices.length > 0;
  if (!choices.length) $("advance-line").textContent = "Продолжить";
}

function choiceButton(choice) {
  const button = document.createElement("button"); button.className = "choice"; button.textContent = choice.label;
  button.addEventListener("click", () => choose(choice)); return button;
}

function advance() {
  const line = currentLine();
  if (!revealed) { clearTimers(); revealFull(line); return; }
  if (state.lineIndex < currentNode().lines.length - 1) { state.lineIndex += 1; persist(false); render(); return; }
  const choices = (currentNode().choices || []).filter(choice => conditionPasses(choice.condition));
  if (choices.length === 0) finishLoop();
}

function choose(choice) {
  if (!revealed) return;
  applyEffect(choice.effect);
  if (choice.target === "cycle-reset") { finishLoop(); return; }
  state.nodeId = choice.target; state.lineIndex = 0; persist(false); render();
}

function finishLoop() {
  clearTimers();
  if (state.cycle >= 3) { resolveEnding(); return; }
  state.cycle += 1; state.nodeId = "intro"; state.lineIndex = 0; persist(false); render(); toast(`Начался цикл ${state.cycle}`);
}

function resolveEnding() {
  const flags = state.variables.flags;
  const ending = state.variables.clues.length >= 5 && flags.foundControl && flags.hasAddress ? "dawn" : (flags.trustedLev || flags.talkedMira ? "witness" : "loop");
  state.ending = ending; persist(false); renderEnding();
}

function renderEnding() {
  const ending = window.STORY.endings[state.ending || "loop"];
  $("scene-kicker").textContent = `${ending.location} · ${ending.time}`;
  $("scene-frame").dataset.location = ending.location === "Кафе «Север»" ? "cafe" : ending.location === "Остановка" ? "stop" : ending.location === "Мастерская" || ending.location === "Диспетчерская" ? "workshop" : "square";
  $("scene-title").textContent = ending.title;
  $("scene-atmosphere").textContent = ending.atmosphere;
  $("speaker-label").textContent = window.STORY.characters[ending.speaker].name;
  $("dialogue-count").textContent = "Финал";
  $("dialogue-text").textContent = ending.text;
  renderCharacters(ending.characters, ending, { speaker: ending.speaker, expression: ending.expressions?.[ending.speaker] }); renderMemory(); renderLocations("square");
  $("choices").replaceChildren(); $("advance-line").hidden = false; $("advance-line").textContent = "Начать новую игру"; $("finish-loop").textContent = "Начать новую игру";
  $("journey-progress").textContent = "Состояние маршрута: утро получило ответ";
  $("map-progress").textContent = "Маршрут завершён";
  activeLineId = null; revealed = true;
}

function clearTimers() { if (revealTimer) window.clearInterval(revealTimer); if (autoTimer) window.clearTimeout(autoTimer); revealTimer = null; autoTimer = null; }

function resetGame() { clearTimers(); state = defaultState(); persist(false); $("finish-loop").textContent = "Завершить цикл"; render(); closeStartScreen(); toast("Новая игра начата"); }

function renderBacklog() {
  const list = $("backlog-list");
  if (!state.history.length) { list.innerHTML = '<p class="settings-note">История появится после первой прочитанной строки.</p>'; return; }
  list.replaceChildren(...state.history.map(item => { const row = document.createElement("div"); row.className = "backlog-line"; row.innerHTML = `<strong>${escapeHtml(item.speaker)}</strong><p>${escapeHtml(item.text)}</p>`; return row; }));
}

function escapeHtml(value) { return value.replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char])); }

function openDrawer(id) { $(id).classList.add("is-open"); $(id).setAttribute("aria-hidden", "false"); if (id === "backlog-drawer") renderBacklog(); }
function closeDrawer(id) { $(id).classList.remove("is-open"); $(id).setAttribute("aria-hidden", "true"); }

$("advance-line").addEventListener("click", () => state.ending ? resetGame() : advance());
$("skip-line").addEventListener("click", () => {
  if (!state.settings.skipRead || !seen(currentLine().id)) return;
  advance();
  while (!state.ending && currentNode() && state.lineIndex < currentNode().lines.length - 1 && seen(currentLine().id)) {
    advance();
  }
});
$("toggle-auto").addEventListener("click", () => { state.settings.autoForward = !state.settings.autoForward; $("toggle-auto").classList.toggle("is-active", state.settings.autoForward); $("auto-forward").checked = state.settings.autoForward; persist(false); toast(state.settings.autoForward ? "Авто включён" : "Авто выключен"); if (state.settings.autoForward && revealed && state.lineIndex < currentNode().lines.length - 1) autoTimer = window.setTimeout(advance, autoDelay(currentLine().text)); });
$("finish-loop").addEventListener("click", () => state.ending ? resetGame() : finishLoop());
$("reset-game").addEventListener("click", resetGame);
$("save-game").addEventListener("click", () => persist(true));
$("open-backlog").addEventListener("click", () => openDrawer("backlog-drawer"));
$("open-settings").addEventListener("click", () => openDrawer("settings-drawer"));
$("start-new").addEventListener("click", resetGame);
$("start-continue").addEventListener("click", closeStartScreen);
document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeDrawer(button.dataset.close)));
document.querySelectorAll(".drawer").forEach(drawer => drawer.addEventListener("click", event => { if (event.target === drawer) closeDrawer(drawer.id); }));

$("text-speed").value = String(state.settings.textSpeed); $("auto-forward").checked = state.settings.autoForward; $("skip-read").checked = state.settings.skipRead; $("toggle-auto").classList.toggle("is-active", state.settings.autoForward);
$("text-speed").addEventListener("change", event => { state.settings.textSpeed = Number(event.target.value); persist(false); render(); });
$("auto-forward").addEventListener("change", event => { state.settings.autoForward = event.target.checked; $("toggle-auto").classList.toggle("is-active", state.settings.autoForward); persist(false); });
$("skip-read").addEventListener("change", event => { state.settings.skipRead = event.target.checked; persist(false); render(); });
document.addEventListener("keydown", event => { if (startScreen && !startScreen.classList.contains("is-hidden")) return; if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)) return; if (event.key === " " || event.key === "Enter") { event.preventDefault(); state.ending ? resetGame() : advance(); } if (event.key.toLowerCase() === "s") persist(true); if (event.key.toLowerCase() === "h") openDrawer("backlog-drawer"); if (event.key === "Escape") document.querySelectorAll(".drawer.is-open").forEach(drawer => closeDrawer(drawer.id)); });

configureStartScreen();
render();
