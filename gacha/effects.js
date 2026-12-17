const capsuleColors = [
  "#ff83b9", "#71e5bd", "#62caff", "#cea0f5",
  "#ff9745", "#ff5050", "#4875ef",
];
let lastColor;

// この関数が完了すると抽選結果を表示する。
export async function playEffect(machine) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // 初回の読み込み中に引いた場合も、本体が表示されてから演出を始める。
  const image = machine.querySelector("img");
  if (!image.complete) await image.decode();
  if (!image.naturalWidth) return;

  const ball = document.createElement("div");
  ball.className = "capsule";
  const choices = capsuleColors.filter(color => color !== lastColor);
  lastColor = choices[Math.floor(Math.random() * choices.length)];
  ball.style.setProperty("--capsule-color", lastColor);
  machine.append(ball);
  try {
    // カプセルの高さは本体の28%。中心から下へ125%移動すると取り出し口に合う。
    await ball.animate([
      { transform: "translateY(125%) scale(.25) rotate(-150deg)", opacity: 0 },
      { transform: "translateY(125%) scale(.45) rotate(-130deg)", offset: 0.12, opacity: 1 },
      { transform: "translateY(-65%) rotate(-25deg)", offset: 0.4 },
      { transform: "translateY(40%) rotate(25deg)", offset: 0.62 },
      { transform: "translateY(-15%) rotate(-15deg)", offset: 0.78 },
      { transform: "translateY(0) rotate(10deg)", offset: 0.87, opacity: 1 },
      { transform: "scale(1.5)", opacity: 0 },
    ], { duration: 1000, easing: "ease-in-out" }).finished;
  } finally {
    ball.remove();
  }
}
