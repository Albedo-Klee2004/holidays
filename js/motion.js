const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeScene = null;

export function initScenes() {
  const scenes = [...document.querySelectorAll(".scene")];
  const current = document.querySelector("#current-scene");
  const railLinks = [...document.querySelectorAll(".scene-rail a[data-rail-scene]")];
  const ending = document.querySelector("#ending");
  let endingCleanup;
  let lastScrolled = null;

  const setActiveRail = sceneId => {
    for (const link of railLinks) {
      link.classList.toggle("is-current", link.dataset.railScene === sceneId);
    }
  };

  const updateScrolledState = () => {
    const scrolled = window.scrollY > 40;
    if (scrolled !== lastScrolled) {
      lastScrolled = scrolled;
      document.body.classList.toggle("is-scrolled", scrolled);
    }
  };

  // Pause all CSS animations when the browser tab is backgrounded
  document.addEventListener("visibilitychange", () => {
    document.body.classList.toggle("is-page-hidden", document.hidden);
  }, { passive: true });

  if (ending && !reducedMotion.matches) {
    ending.addEventListener("animationend", event => {
      if (event.animationName !== "final-star-rise" || !ending.classList.contains("ending-blur-intro")) return;
      ending.classList.remove("ending-blur-intro");
      ending.classList.add("ending-water-pop");
      endingCleanup = window.setTimeout(() => ending.classList.remove("ending-water-pop"), 1900);
    });
  }

  const updateScrollMotion = () => {
    updateScrolledState();
    if (!activeScene) return;
    const bounds = activeScene.getBoundingClientRect();
    const sceneCenter = bounds.top + bounds.height / 2;
    const distance = (sceneCenter - innerHeight / 2) / Math.max(innerHeight, bounds.height);
    for (const element of activeScene.querySelectorAll("[data-scroll-depth]")) {
      const depth = Number(element.dataset.scrollDepth) || 0;
      const shift = Math.max(-28, Math.min(28, -distance * depth * 90));
      const rounded = Math.round(shift * 10) / 10;
      if (element.dataset.lastShift !== String(rounded)) {
        element.dataset.lastShift = String(rounded);
        element.style.setProperty("--scroll-shift", `${rounded}px`);
      }
    }
  };

  let scrollPending = false;
  const requestScrollMotion = () => {
    if (scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(() => {
      if (reducedMotion.matches) updateScrolledState();
      else updateScrollMotion();
      scrollPending = false;
    });
  };

  updateScrolledState();

  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    scenes.forEach(scene => scene.classList.add("is-active"));
    activeScene = scenes[0] || null;
    if (!reducedMotion.matches && ending) ending.classList.add("ending-blur-intro");
    window.addEventListener("scroll", requestScrollMotion, { passive: true });
    return;
  }

  activeScene = document.querySelector(".scene.is-active") || scenes[0] || null;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.28) {
        if (activeScene && activeScene !== entry.target) {
          activeScene.classList.remove("is-active");
          activeScene.style.removeProperty("--pointer-x");
          activeScene.style.removeProperty("--pointer-y");
        }
        activeScene = entry.target;
        entry.target.classList.add("is-active");
        if (entry.target === ending) {
          window.clearTimeout(endingCleanup);
          ending.classList.remove("ending-water-pop", "ending-blur-intro");
          void ending.offsetWidth;
          ending.classList.add("ending-blur-intro");
        }
        const sceneId = entry.target.dataset.scene;
        if (current) current.textContent = sceneId;
        setActiveRail(sceneId);
        updateScrollMotion();
      } else {
        entry.target.classList.remove("is-active");
        if (entry.target === ending) {
          window.clearTimeout(endingCleanup);
          ending.classList.remove("ending-water-pop", "ending-blur-intro");
        }
      }
    }
  }, { threshold: [0, 0.28] });

  scenes.forEach(scene => observer.observe(scene));
  window.addEventListener("scroll", requestScrollMotion, { passive: true });
  window.addEventListener("resize", requestScrollMotion, { passive: true });
}

export function initParallax(enabled) {
  if (!enabled || reducedMotion.matches || matchMedia("(pointer: coarse)").matches) return;
  let frame = 0;
  let nextX = 0;
  let nextY = 0;

  const flush = () => {
    frame = 0;
    const target = activeScene || document.documentElement;
    target.style.setProperty("--pointer-x", nextX.toFixed(3));
    target.style.setProperty("--pointer-y", nextY.toFixed(3));
  };

  document.addEventListener("pointermove", event => {
    nextX = (event.clientX / innerWidth - 0.5) * 2;
    nextY = (event.clientY / innerHeight - 0.5) * 2;
    if (!frame) frame = requestAnimationFrame(flush);
  }, { passive: true });

  document.addEventListener("pointerleave", () => {
    nextX = 0;
    nextY = 0;
    if (!frame) frame = requestAnimationFrame(flush);
  }, { passive: true });
}

const FLAKE_SVGS = [
  `<svg viewBox="0 0 32 32" fill="none"><g stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M16 3v26M3 16h26M6.8 6.8l18.4 18.4M25.2 6.8L6.8 25.2"/><path d="M16 8l-3-3M16 8l3-3M16 24l-3 3M16 24l3 3M8 16l-3-3M8 16l-3 3M24 16l3-3M24 16l3 3"/></g></svg>`,
  `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l2.2 8.2L22 12l-8 2.8L12 23l-2.2-8.2L2 12l8-2.8L12 1Z" opacity="0.88"/></svg>`
];

export function initSnow(enabled) {
  const layer = document.querySelector(".snow-layer");
  if (!layer || !enabled || reducedMotion.matches) return;
  layer.setAttribute("aria-hidden", "true");
  const count = matchMedia("(max-width: 700px)").matches ? 8 : 12;
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < count; index += 1) {
    const flake = document.createElement("span");
    const duration = 11 + Math.random() * 14;
    const isCrystal = index % 3 !== 0;
    flake.className = "snowflake-particle";
    flake.innerHTML = isCrystal ? FLAKE_SVGS[0] : FLAKE_SVGS[1];
    flake.style.setProperty("--flake-x", `${((index + Math.random()) / count) * 100}%`);
    flake.style.setProperty("--flake-size", `${isCrystal ? 11 + Math.random() * 11 : 7 + Math.random() * 6}px`);
    flake.style.setProperty("--flake-duration", `${duration}s`);
    flake.style.setProperty("--flake-delay", `${-Math.random() * duration}s`);
    flake.style.setProperty("--flake-drift", `${Math.random() * 18 - 9}vw`);
    flake.style.setProperty("--flake-rotation", `${180 + Math.random() * 320}deg`);
    flake.style.setProperty("--flake-opacity", `${0.32 + Math.random() * 0.42}`);
    fragment.append(flake);
  }
  layer.append(fragment);
}
