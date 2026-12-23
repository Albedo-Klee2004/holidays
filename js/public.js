import { getConfig } from "./config.js";
import { initParallax, initScenes, initSnow } from "./motion.js";

const config = getConfig();

document.querySelectorAll("[data-content]").forEach(element => {
  const value = config[element.dataset.content];
  if (typeof value === "string") element.textContent = value;
});

document.querySelectorAll("[data-image]").forEach(frame => {
  const url = config[frame.dataset.image];
  if (url) {
    const image = new Image();
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = url;
    image.addEventListener("load", () => {
      image.className = "photo-image";
      frame.classList.add("has-image");
      const target = frame.querySelector(".photo-mat") || frame;
      frame.querySelector(".photo-placeholder")?.remove();
      target.append(image);
    });
  }
});

document.body.classList.toggle("floating-off", !config.animations.floating);
document.body.classList.toggle("snow-off", !config.animations.snowfall);
initScenes();
initParallax(config.animations.parallax);
initSnow(config.animations.snowfall);

const moon = document.querySelector(".moon-object");
moon.addEventListener("click", () => {
  moon.classList.remove("is-touched");
  void moon.offsetWidth;
  moon.classList.add("is-touched");
});
moon.addEventListener("animationend", event => {
  if (event.animationName === "pulse") moon.classList.remove("is-touched");
});
moon.addEventListener("pointermove", event => {
  if (matchMedia("(pointer: coarse)").matches || !config.animations.parallax) return;
  const rect = moon.getBoundingClientRect();
  moon.style.setProperty("--tilt-x", `${((event.clientY - rect.top) / rect.height - 0.5) * -10}deg`);
  moon.style.setProperty("--tilt-y", `${((event.clientX - rect.left) / rect.width - 0.5) * 10}deg`);
});
moon.addEventListener("pointerleave", () => {
  moon.style.setProperty("--tilt-x", "0deg");
  moon.style.setProperty("--tilt-y", "0deg");
});

document.querySelectorAll(".photo-frame").forEach(frame => {
  frame.addEventListener("click", () => {
    frame.classList.toggle("is-selected");
    frame.setAttribute("aria-pressed", String(frame.classList.contains("is-selected")));
  });
});

const letter = document.querySelector(".letter-object");
letter.addEventListener("click", () => {
  const open = letter.getAttribute("aria-expanded") !== "true";
  letter.setAttribute("aria-expanded", String(open));
  letter.setAttribute("aria-label", open ? "Close your letter" : "Open your letter");
  letter.querySelector(".letter-hint").textContent = open ? "CLICK TO CLOSE" : "CLICK TO OPEN";
  document.querySelector(".letter-message").classList.toggle("is-visible", open);
});

const audio = document.querySelector("#background-audio");
const soundToggle = document.querySelector(".sound-toggle");
const soundLabel = document.querySelector(".sound-label");
if (config.musicUrl) {
  audio.src = config.musicUrl;
  audio.addEventListener("error", () => {
    soundToggle.disabled = true;
    soundLabel.textContent = "Audio unavailable";
  });
  try {
    if (localStorage.getItem("winter-story-sound") === "on") soundLabel.textContent = "Sound ready";
  } catch { /* Audio remains available without saved preferences. */ }
} else {
  soundToggle.hidden = true;
}
soundToggle.addEventListener("click", async () => {
  try {
    await setAudio(audio.paused);
    localStorage.setItem("winter-story-sound", audio.paused ? "off" : "on");
  } catch {
    soundLabel.textContent = "Audio unavailable";
  }
});

async function setAudio(play) {
  if (play) await audio.play();
  else audio.pause();
  soundToggle.setAttribute("aria-pressed", String(play));
  soundLabel.textContent = play ? "Sound on" : "Sound off";
}
