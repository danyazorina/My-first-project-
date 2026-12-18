const scenes = [
  { title: "СОН НЕ ПРИХОДИТ", text: "Редкое заболевание постепенно лишает человека способности нормально спать." },
  { title: "НЕПОЛАДКА В МОЗГЕ", text: "При FFI поражается таламус — область мозга, участвующая в регуляции сна." },
  { title: "НАРУШЕНИЕ РИТМА", text: "По мере развития болезни возникают тяжёлые нарушения сна и работы нервной системы." },
  { title: "НАСЛЕДСТВЕННАЯ ФОРМА", text: "Фатальная семейная бессонница связана с редкой наследственной мутацией гена PRNP." },
  { title: "РЕДКОЕ И ТЯЖЁЛОЕ", text: "Это крайне редкое и тяжёлое заболевание. История основана на медицинских фактах." }
];
const intro = document.querySelector("#intro");
const story = document.querySelector("#story");
const startButton = document.querySelector("#startButton");
const restartButton = document.querySelector("#restartButton");
const heading = document.querySelector("#heading");
const caption = document.querySelector("#caption");
const counter = document.querySelector("#counter");
const progress = document.querySelector("#progress");
let sceneIndex = 0;
let timer = null;
let audioContext = null;
let master = null;

function showScene(index) {
  const scene = scenes[index];
  heading.textContent = scene.title;
  caption.textContent = scene.text;
  counter.textContent = String(index + 1).padStart(2, "0") + " / " + String(scenes.length).padStart(2, "0");
  progress.style.width = ((index + 1) / scenes.length * 100) + "%";
}

function startSound() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = new AudioCtx();
  master = audioContext.createGain();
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
  if (timer) clearInterval(timer);
  timer = null;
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
  timer = setInterval(() => {
    sceneIndex += 1;
    if (sceneIndex >= scenes.length) {
      stopSequence();
      return;
    }
    showScene(sceneIndex);
  }, 7000);
}
startButton.addEventListener("click", startSequence);
restartButton.addEventListener("click", startSequence);