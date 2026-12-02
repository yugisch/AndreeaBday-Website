const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const loopBtn = document.getElementById("loopBtn");
const seekBar = document.getElementById("seekBar");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const musicHint = document.getElementById("musicHint");

let isSeeking = false;
let audioUnlocked = false;

function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}

function updateDuration() {
  const d = audio.duration;
  if (isFinite(d) && d > 0) {
    durationEl.textContent = formatTime(d);
    seekBar.max = d;
  }
}

function setProgress(time) {
  if (!isFinite(time)) return;
  seekBar.value = time;
  currentTimeEl.textContent = formatTime(time);
}

// ---- Autoplay (once) ----
async function tryAutoplay() {
  try {
    await audio.play();
    audioUnlocked = true;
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

// Unlock only on first intentional interaction with the page,
// but ignore interactions that are already on the player controls
function unlockAudio(e) {
  if (audioUnlocked) return;
  // Don't steal events from the seek bar / buttons
  if (e && e.target && (e.target.closest(".music-dock") || e.target === seekBar)) {
    return;
  }
  if (audio.paused) {
    audio.play().then(() => {
      audioUnlocked = true;
      musicHint.textContent = "Now playing ✦";
    }).catch(() => {});
  } else {
    audioUnlocked = true;
  }
  document.removeEventListener("click", unlockAudio);
  document.removeEventListener("touchstart", unlockAudio);
  document.removeEventListener("keydown", unlockAudio);
}
document.addEventListener("click", unlockAudio);
document.addEventListener("touchstart", unlockAudio, { passive: true });
document.addEventListener("keydown", unlockAudio);

// ---- Play / Pause ----
playBtn.addEventListener("click", async () => {
  try {
    await audio.play();
    audioUnlocked = true;
    musicHint.textContent = "Now playing ✦";
  } catch {
    musicHint.textContent = "Couldn't start playback. Try again.";
  }
});

pauseBtn.addEventListener("click", () => {
  audio.pause();
  musicHint.textContent = "Paused.";
});

// ---- Loop toggle ----
loopBtn.addEventListener("click", () => {
  audio.loop = !audio.loop;
  loopBtn.classList.toggle("active", audio.loop);
  loopBtn.title = audio.loop ? "Loop on" : "Loop off";
  musicHint.textContent = audio.loop ? "Loop on ✦" : "Loop off";
});

// ---- Duration / progress ----
audio.addEventListener("loadedmetadata", updateDuration);
audio.addEventListener("durationchange", updateDuration);
// In case metadata already available (cached)
if (audio.readyState >= 1) updateDuration();

audio.addEventListener("timeupdate", () => {
  if (isSeeking) return;
  setProgress(audio.currentTime);
});

audio.addEventListener("ended", () => {
  if (!audio.loop) {
    musicHint.textContent = "Song finished. Press play to hear it again.";
    setProgress(0);
  }
});

audio.addEventListener("play", () => {
  musicHint.textContent = "Now playing ✦";
});

// ---- Seek bar (robust for mouse + touch) ----
function beginSeek() {
  isSeeking = true;
}

function duringSeek() {
  // live preview of time while dragging
  const t = Number(seekBar.value);
  currentTimeEl.textContent = formatTime(t);
}

function endSeek() {
  const t = Number(seekBar.value);
  if (isFinite(t)) {
    try {
      audio.currentTime = t;
    } catch (_) {}
  }
  isSeeking = false;
  setProgress(audio.currentTime);
}

// input = continuous while dragging (mouse + most touch browsers)
seekBar.addEventListener("input", () => {
  beginSeek();
  duringSeek();
});

// change = released (desktop + some mobile)
seekBar.addEventListener("change", endSeek);

// Pointer events for reliable mobile drag end
seekBar.addEventListener("pointerdown", (e) => {
  beginSeek();
  // capture so we still get pointerup even if finger leaves the bar
  seekBar.setPointerCapture?.(e.pointerId);
});

seekBar.addEventListener("pointerup", endSeek);
seekBar.addEventListener("pointercancel", endSeek);

// Fallback for older mobile browsers
seekBar.addEventListener("touchstart", beginSeek, { passive: true });
seekBar.addEventListener("touchend", endSeek);
seekBar.addEventListener("touchcancel", endSeek);
