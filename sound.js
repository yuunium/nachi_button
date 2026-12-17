let currentAudio = null;

export async function loadSounds() {
  const response = await fetch(new URL("./sounds.json", import.meta.url), { cache: "no-cache" });
  if (!response.ok) throw new Error(`音声一覧を読み込めませんでした（HTTP ${response.status}）。`);
  const files = await response.json();
  if (!Array.isArray(files) || !files.length ||
      !files.every(file => typeof file === "string" && /\.mp3$/i.test(file))) {
    throw new Error("音声一覧が空か、形式が正しくありません。");
  }
  return files;
}

export function soundName(file) {
  return file.replace(/\.mp3$/i, "");
}

export function stopSound() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}

export function prepareSound(file) {
  const url = new URL("./sounds/" + encodeURIComponent(file), import.meta.url);
  return new Audio(url.href);
}

export function playSound(file, status, audio = prepareSound(file)) {
  stopSound();
  currentAudio = audio;
  status.textContent = "再生中: " + soundName(file);

  audio.onended = () => {
    if (audio === currentAudio) {
      status.textContent = "再生済: " + soundName(file);
      currentAudio = null;
    }
  };
  audio.play().catch((error) => {
    if (audio === currentAudio) {
      status.textContent = error.name === "NotAllowedError"
        ? "自動再生できませんでした。ボタンを押すと再生できます。"
        : "音声を再生できませんでした。";
      console.error("audio play error:", error);
    }
  });
}

export function createSoundButton(file, status) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = soundName(file);
  button.addEventListener("click", () => playSound(file, status));
  return button;
}
