// Refresh always starts at the top, even if Chrome retained a prior anchor.
const navigationEntry = performance.getEntriesByType?.("navigation")?.[0];
if (navigationEntry?.type === "reload") {
  history.scrollRestoration = "manual";
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
  const resetRefreshScroll = () => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, 0)));
    setTimeout(() => {
      if (window.scrollY < 2) document.documentElement.style.removeProperty("scroll-behavior");
    }, 140);
  };
  window.addEventListener("pageshow", resetRefreshScroll, { once: true });
  setTimeout(resetRefreshScroll, 0);
}

const locale = document.querySelector("[data-locale-menu]");
const localeTrigger = document.querySelector("[data-locale-trigger]");
const localePanel = document.querySelector(".locale__panel");
if (locale && localeTrigger && localePanel) {
  const closeLocale = () => {
    localeTrigger.setAttribute("aria-expanded", "false");
    localePanel.hidden = true;
  };
  localeTrigger.addEventListener("click", () => {
    const open = localeTrigger.getAttribute("aria-expanded") !== "true";
    localeTrigger.setAttribute("aria-expanded", String(open));
    localePanel.hidden = !open;
  });
  document.addEventListener("click", event => {
    if (!locale.contains(event.target)) closeLocale();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeLocale();
      localeTrigger.focus();
    }
  });
}
const menuButtons = [...document.querySelectorAll("[data-mega-trigger]")];
const megaMenu = document.querySelector("[data-mega-menu]");
if (menuButtons.length && megaMenu) {
  let menuOpen = false;
  let closeFallback;
  const finishMenuClose = event => {
    if (event && (event.target !== megaMenu || event.propertyName !== "opacity")) return;
    if (menuOpen) return;
    megaMenu.hidden = true;
    megaMenu.removeEventListener("transitionend", finishMenuClose);
    clearTimeout(closeFallback);
  };
  const setMenu = open => {
    menuOpen = open;
    clearTimeout(closeFallback);
    megaMenu.removeEventListener("transitionend", finishMenuClose);
    for (const button of menuButtons) button.setAttribute("aria-expanded", String(open));
    if (open) {
      megaMenu.hidden = false;
      megaMenu.inert = false;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (menuOpen) megaMenu.classList.add("is-open");
      }));
      return;
    }
    megaMenu.classList.remove("is-open");
    megaMenu.inert = true;
    if (megaMenu.hidden) return;
    megaMenu.addEventListener("transitionend", finishMenuClose);
    closeFallback = setTimeout(finishMenuClose, 500);
  };
  for (const button of menuButtons) button.addEventListener("click", () => {
    setMenu(!menuOpen);
  });
  megaMenu.addEventListener("click", event => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", event => {
    if (!megaMenu.contains(event.target) && !menuButtons.some(button => button.contains(event.target))) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      setMenu(false);
      menuButtons[0].focus();
    }
  });
}
const storyScenes = [...document.querySelectorAll(".story-section")];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Load each Blender background only as its section approaches the viewport.
const backgroundVideos = [...document.querySelectorAll("[data-background-video]")];
if (!reduceMotion && backgroundVideos.length) {
  const loadBackgroundSource = (video, source) => {
    video.src = source;
    video.load();
    const playback = video.play();
    if (playback?.catch) playback.catch(() => {});
  };
  const startBackgroundVideo = video => {
    if (!video.getAttribute("src")) {
      video.addEventListener("error", () => {
        const fallback = video.dataset.backgroundVideoFallback;
        if (!fallback || video.dataset.fallbackActive === "true") return;
        video.dataset.fallbackActive = "true";
        loadBackgroundSource(video, fallback);
      });
      loadBackgroundSource(video, video.dataset.backgroundVideo);
    }
    const playback = video.play();
    if (playback?.catch) playback.catch(() => {});
  };
  if ("IntersectionObserver" in window) {
    const backgroundObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) startBackgroundVideo(entry.target);
        else entry.target.pause();
      }
    }, { rootMargin: "180px 0px", threshold: 0 });
    backgroundVideos.forEach(video => backgroundObserver.observe(video));
  } else {
    backgroundVideos.forEach(startBackgroundVideo);
  }
}
if (!reduceMotion && "IntersectionObserver" in window) {
  const sceneObserver = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      sceneObserver.unobserve(entry.target);
    }
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });
  storyScenes.forEach(scene => sceneObserver.observe(scene));
} else {
  storyScenes.forEach(scene => scene.classList.add("is-visible"));
}const heroVideo = document.querySelector("[data-hero-video]");
if (heroVideo) {
  // The rendered hero plays once and holds its final frame. It never loops.
  heroVideo.addEventListener("ended", () => heroVideo.pause());
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroVideo.pause();
    heroVideo.removeAttribute("autoplay");
  }
}


