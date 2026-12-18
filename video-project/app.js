const scenes = [
  { title: "НОЧЬ БЕЗ СНА", text: "Представьте, что вы больше не можете уснуть.", duration: 9000, visual: "scene-1" },
  { title: "ЦЕНТР СНА", text: "При фатальной семейной бессоннице страдает таламус — важная часть системы регуляции сна.", duration: 9000, visual: "scene-2" },
  { title: "СИГНАЛ НАРУШЕН", text: "Болезнь связана с патологическим изменением прионного белка и нарушением работы нервной системы.", duration: 9000, visual: "scene-3" },
  { title: "БЕССОННЫЕ НОЧИ", text: "Постепенно возникают тяжёлые нарушения сна и другие неврологические симптомы.", duration: 9000, visual: "scene-4" },
  { title: "ФАТАЛЬНАЯ СЕМЕЙНАЯ БЕССОННИЦА", text: "Редкое наследственное заболевание, связанное с вариантом гена PRNP. Это не обычная бессонница.", duration: 9000, visual: "scene-5" }
];
const intro = document.querySelector("#intro");
const story = document.querySelector("#story");
const startButton = document.querySelector("#startButton");
const restartButton = document.querySelector("#restartButton");
const heading = document.querySelector("#heading");
const caption = document.querySelector("#caption");
const counter = document.querySelector("#counter");
const progress = document.querySelector("#progress");
const visualStage = document.querySelector("#visualStage");
let sceneIndex = 0;
let timer = null;
let audioContext = null;

function showScene(index) {
  const scene = scenes[index];
  heading.textContent = scene.title;
  caption.textContent = scene.text;
  counter.textContent = String(index + 1).padStart(2, "0") + " / " + String(scenes.length).padStart(2, "0");
  progress.style.width = ((index + 1) / scenes.length * 100) + "%";
  visualStage.className = "visual-stage " + scene.visual;
  story.classList.remove("scene-flash");
  void story.offsetWidth;
  story.classList.add("scene-flash");
}

function startSound() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = new AudioCtx();
  const master = audioContext.createGain();
  master.gain.value = 0.22;
  master.connect(audioContext.destination);
  [110, 164.8, 220].forEach((frequency, i) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = i === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    gain.gain.value = i === 2 ? 0.16 : 0.32;
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start();
  });
  const lfo = audioContext.createOscillator();
  const depth = audioContext.createGain();
  lfo.frequency.value = 0.12;
  depth.gain.value = 0.018;
  lfo.connect(depth);
  depth.connect(master.gain);
  lfo.start();
}

function stopSequence() {
  if (timer) clearTimeout(timer);
  timer = null;
}

function advanceScene() {
  sceneIndex += 1;
  if (sceneIndex >= scenes.length) {
    stopSequence();
    return;
  }
  showScene(sceneIndex);
  timer = setTimeout(advanceScene, scenes[sceneIndex].duration);
}

function startSequence() {
  stopSequence();
  sceneIndex = 0;
  intro.classList.add("hidden");
  story.classList.remove("hidden");
  showScene(sceneIndex);
  if (!audioContext) startSound();
  if (audioContext && audioContext.state !== "running") {
    audioContext.resume().catch((error) => console.warn("Audio could not start:", error));
  }
  timer = setTimeout(advanceScene, scenes[0].duration);
}

startButton.addEventListener("click", startSequence);
restartButton.addEventListener("click", startSequence);
