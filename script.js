const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const loopBtn = document.getElementById("loopBtn");
const seekBar = document.getElementById("seekBar");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const musicHint = document.getElementById("musicHint");

let isSeeking = false;

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}

// Try to autoplay on load (browsers often block this until user interaction)
async function tryAutoplay() {
  try {
    await audio.play();
    musicHint.textContent = "Now playing ✦";
  } catch {
    musicHint.textContent = "Press play to start the song ✦";
  }
}

if (document.readyState === "complete") {
  tryAutoplay();
} else {
  window.addEventListener("load", tryAutoplay);
}

// Also try again on first user interaction (covers strict autoplay policies)
const unlockAudio = () => {
  if (audio.paused) {
    audio.play().then(() => {
      musicHint.textContent = "Now playing ✦";
    }).catch(() => {});
  }
  document.removeEventListener("click", unlockAudio);
  document.removeEventListener("touchstart", unlockAudio);
  document.removeEventListener("keydown", unlockAudio);
};
document.addEventListener("click", unlockAudio);
document.addEventListener("touchstart", unlockAudio);
document.addEventListener("keydown", unlockAudio);

playBtn.addEventListener("click", async () => {
  try {
    await audio.play();
    musicHint.textContent = "Now playing ✦";
  } catch {
    musicHint.textContent = "Couldn't start playback. Try again.";
  }
});

pauseBtn.addEventListener("click", () => {
  audio.pause();
  musicHint.textContent = "Paused.";
});

// Loop toggle — glows when on
loopBtn.addEventListener("click", () => {
  audio.loop = !audio.loop;
  loopBtn.classList.toggle("active", audio.loop);
  loopBtn.title = audio.loop ? "Loop on" : "Loop off";
  musicHint.textContent = audio.loop ? "Loop on ✦" : "Loop off";
});

audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
  seekBar.max = audio.duration || 100;
});

audio.addEventListener("timeupdate", () => {
  if (!isSeeking) {
    seekBar.value = audio.currentTime;
    currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener("ended", () => {
  if (!audio.loop) {
    musicHint.textContent = "Song finished. Press play to hear it again.";
    seekBar.value = 0;
    currentTimeEl.textContent = "0:00";
  }
});

audio.addEventListener("play", () => {
  musicHint.textContent = "Now playing ✦";
});

// Seek bar
seekBar.addEventListener("input", () => {
  isSeeking = true;
  currentTimeEl.textContent = formatTime(Number(seekBar.value));
});

seekBar.addEventListener("change", () => {
  audio.currentTime = Number(seekBar.value);
  isSeeking = false;
});

seekBar.addEventListener("pointerdown", () => { isSeeking = true; });
seekBar.addEventListener("pointerup", () => {
  audio.currentTime = Number(seekBar.value);
  isSeeking = false;
});
