const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const musicHint = document.getElementById("musicHint");

// Try to autoplay on load (browsers often block this until user interaction)
async function tryAutoplay() {
  try {
    await audio.play();
    musicHint.textContent = "Now playing ✦";
  } catch {
    musicHint.textContent = "Press play to start the song ✦";
  }
}

// Attempt autoplay once the page is ready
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

restartBtn.addEventListener("click", () => {
  audio.currentTime = 0;
  audio.play().then(() => {
    musicHint.textContent = "Now playing ✦";
  }).catch(() => {});
});

audio.addEventListener("ended", () => {
  musicHint.textContent = "Song finished. Press restart to hear it again.";
});

audio.addEventListener("play", () => {
  musicHint.textContent = "Now playing ✦";
});
