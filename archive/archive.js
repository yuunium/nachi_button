import { playSound, stopSound } from "../sound.js";

const status = document.getElementById("played");

for (const button of document.querySelectorAll("button[data-sound]")) {
  button.addEventListener("click", () => {
    const file = button.dataset.sound;
    const audio = new Audio("./sounds/" + encodeURIComponent(file));
    playSound(file, status, audio);
  });
}

window.addEventListener("pagehide", stopSound);
