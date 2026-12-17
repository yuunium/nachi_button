import { setShareLink } from "../share.js";
import { createSoundButton, loadSounds, playSound, prepareSound, soundName, stopSound } from "../sound.js?v=20261217";
import { playEffect } from "./effects.js";

const draw = document.getElementById("draw");
const skipEffect = document.getElementById("skip-effect");
const autoplay = document.getElementById("autoplay");
const machine = document.getElementById("machine");
const result = document.getElementById("result");
const message = document.getElementById("message");
const playStatus = document.getElementById("play-status");
const openBook = document.getElementById("open-book");
const book = document.getElementById("book");
const bookStatus = document.getElementById("book-status");
const collectedOnly = document.getElementById("collected-only");
const storageKey = "nachibutton.gacha.collection";
const storageWarning = document.getElementById("storage-warning");
const collected = new Set();
let files = [];

for (const [option, key] of [[skipEffect, "nachibutton.gacha.skipEffect"], [autoplay, "nachibutton.gacha.autoplay"]]) {
  try {
    option.checked = localStorage.getItem(key) === "true";
  } catch {
    storageWarning.hidden = false;
  }

  option.addEventListener("change", () => {
    try {
      localStorage.setItem(key, String(option.checked));
    } catch {
      storageWarning.hidden = false;
    }
  });
}

function readCollection() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(saved)) {
      for (const file of saved) {
        if (files.includes(file)) collected.add(file);
      }
    }
  } catch {
    storageWarning.hidden = false;
  }
}

function updateCount() {
  const count = `${collected.size} / ${files.length}`;
  document.getElementById("count").textContent = count;
  document.getElementById("progress").textContent = count;
}

function collect(file) {
  readCollection();
  collected.add(file);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...collected]));
  } catch {
    storageWarning.hidden = false;
  }
  updateCount();
}

function renderBook() {
  const container = document.getElementById("collection");
  const list = collectedOnly.checked ? files.filter(file => collected.has(file)) : files;
  container.replaceChildren(...list.map(file => {
    const button = createSoundButton(file, bookStatus);
    button.disabled = !collected.has(file);
    return button;
  }));
  container.scrollTop = 0;
}

openBook.addEventListener("click", () => {
  stopSound();
  playStatus.textContent = "";
  readCollection();
  updateCount();
  collectedOnly.disabled = collected.size === 0;
  renderBook();
  bookStatus.textContent = "ガチャで引いたボタンをいつでも聴けます。";
  book.showModal();
});
collectedOnly.addEventListener("change", renderBook);
book.addEventListener("close", stopSound);

function showResult(file) {
  const prize = createSoundButton(file, playStatus);
  document.getElementById("prize").replaceChildren(prize);
  playStatus.textContent = "";
  setShareLink(soundName(file), "gacha");
  machine.hidden = true;
  result.hidden = false;
  draw.textContent = "もう1回引く";
  prize.focus({ preventScroll: true });
}

draw.addEventListener("click", async () => {
  draw.disabled = true;
  openBook.disabled = true;
  skipEffect.disabled = true;
  autoplay.disabled = true;
  stopSound();
  result.hidden = true;
  machine.hidden = false;
  message.textContent = "";
  draw.textContent = "抽選中…";
  const file = files[Math.floor(Math.random() * files.length)];
  // 演出中は音声の読み込みだけを行い、結果を表示したら再生する。
  const audio = autoplay.checked ? prepareSound(file) : null;
  try {
    if (!skipEffect.checked) await playEffect(machine);
  } catch (error) {
    console.error("演出を再生できませんでした。", error);
  }
  collect(file);
  showResult(file);
  if (audio) playSound(file, playStatus, audio);
  draw.disabled = false;
  openBook.disabled = false;
  skipEffect.disabled = false;
  autoplay.disabled = false;
});

async function init() {
  try {
    files = await loadSounds();
  } catch (error) {
    console.error(error);
    message.textContent = "音声一覧を読み込めませんでした。ページを再読み込みしてください。";
    return;
  }

  readCollection();
  updateCount();
  draw.disabled = false;
  openBook.disabled = false;
  message.textContent = "";
}

init();
