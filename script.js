import { createSoundButton, loadSounds, soundName } from "./sound.js";
import { setShareLink } from "./share.js";

let soundsData = [];

function katakanaToHiragana(text) {
  return text.replace(/[\u30a1-\u30f6]/g, (char) => {
    return String.fromCharCode(char.charCodeAt(0) - 0x60);
  });
}

function normalizeForSort(text) {
  return katakanaToHiragana(text)
    .normalize("NFKC")
    .toLowerCase()
    .trim();
}

function renderButtons(list) {
  const container = document.getElementById("buttons");
  const status = document.getElementById("played");
  container.replaceChildren(...list.map(file => createSoundButton(file, status)));
}

function setupSharing() {
  const container = document.getElementById("buttons");
  const dialog = document.getElementById("share-dialog");
  let timer;
  let pressed;

  function cancelPress() {
    clearTimeout(timer);
    pressed = null;
  }

  function openShare(button) {
    cancelPress();
    if (dialog.open) return;
    document.getElementById("share-name").textContent = button.textContent;
    setShareLink(button.textContent);
    dialog.showModal();
  }

  container.addEventListener("pointerdown", event => {
    cancelPress();
    const button = event.target.closest("button");
    if (!button || !event.isPrimary || event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    pressed = { x: event.clientX, y: event.clientY };
    timer = setTimeout(() => openShare(button), 550);
  });
  container.addEventListener("pointermove", event => {
    if (pressed && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 10) {
      cancelPress();
    }
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    container.addEventListener(type, cancelPress);
  }
  window.addEventListener("blur", cancelPress);

  // 長押しから指を離したときのクリックで音声を再生しない。
  container.addEventListener("click", event => {
    if (dialog.open) event.stopPropagation();
  }, true);

  // 右クリックやキーボードのメニューキーからも開ける。
  container.addEventListener("contextmenu", event => {
    const button = event.target.closest("button");
    if (!button) return;
    event.preventDefault();
    openShare(button);
  });
  document.getElementById("share").addEventListener("click", () => dialog.close());
}

function showJsonOrder() {
  renderButtons(soundsData);
}

function showReverseJsonOrder() {
  renderButtons([...soundsData].reverse());
}

function showKanaOrder() {
  const sorted = [...soundsData].sort((a, b) => {
    const aName = normalizeForSort(soundName(a));
    const bName = normalizeForSort(soundName(b));
    return aName.localeCompare(bName, "ja");
  });

  renderButtons(sorted);
}

document.getElementById("jsonOrder").addEventListener("click", showJsonOrder);
document.getElementById("reverseJsonOrder").addEventListener("click", showReverseJsonOrder);
document.getElementById("kanaOrder").addEventListener("click", showKanaOrder);
setupSharing();

try {
  soundsData = await loadSounds();
  showReverseJsonOrder();
} catch (error) {
  console.error(error);
  document.getElementById("buttons").textContent = "音声一覧を読み込めませんでした。";
}
