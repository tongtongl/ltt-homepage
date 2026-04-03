const content = window.LTT_CONTENT || { galleries: {} };

const body = document.body;
const loadingScreen = document.getElementById("loading-screen");
const loadingBarFill = document.getElementById("loading-bar-fill");
const revealItems = document.querySelectorAll(".reveal");
const counters = document.querySelectorAll(".counter");
const progressBar = document.getElementById("scroll-progress-bar");
const heroStage = document.getElementById("hero-stage");
const magneticElements = document.querySelectorAll(".magnetic");
const motionToggle = document.getElementById("motion-toggle");
const soundToggle = document.getElementById("sound-toggle");
const galleryModal = document.getElementById("gallery-modal");
const galleryGrid = document.getElementById("gallery-grid");
const galleryEyebrow = document.getElementById("gallery-eyebrow");
const galleryTitle = document.getElementById("gallery-title");
const galleryDescription = document.getElementById("gallery-description");
const toast = document.getElementById("toast");
const sceneSlides = document.querySelectorAll(".scene-slide");
const sceneSections = document.querySelectorAll("[data-scene]");
const transitionPanels = document.querySelectorAll(".section-shell, .section-band");

body.classList.add("loading");

window.addEventListener("load", () => {
  let progress = 0;
  const timer = setInterval(() => {
    progress += 10;
    loadingBarFill.style.width = `${Math.min(progress, 100)}%`;
    if (progress >= 100) {
      clearInterval(timer);
      loadingScreen.classList.add("is-hidden");
      body.classList.remove("loading");
    }
  }, 60);
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.14,
    rootMargin: "0px 0px -8% 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  {
    threshold: 0.6,
  }
);

counters.forEach((counter) => counterObserver.observe(counter));

function animateCounter(element) {
  const target = Number(element.dataset.target || 0);
  const duration = 1400;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    element.textContent = target >= 1000 ? value.toLocaleString("en-US") : value;
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

window.addEventListener(
  "scroll",
  () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    progressBar.style.width = `${ratio * 100}%`;
  },
  { passive: true }
);

if (heroStage) {
  window.addEventListener("mousemove", (event) => {
    if (window.innerWidth < 900 || body.classList.contains("motion-paused")) return;
    const rect = heroStage.getBoundingClientRect();
    const offsetX = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
    const offsetY = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
    heroStage.style.transform = `translate3d(${offsetX * 18}px, ${offsetY * 18}px, 0) rotateX(${offsetY * -4}deg) rotateY(${offsetX * 5}deg)`;
  });

  window.addEventListener("mouseleave", () => {
    heroStage.style.transform = "";
  });
}

magneticElements.forEach((element) => {
  element.addEventListener("mousemove", (event) => {
    if (window.innerWidth < 768) return;
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    element.style.transform = `translate(${x * 0.14}px, ${y * 0.14}px)`;
  });

  element.addEventListener("mouseleave", () => {
    element.style.transform = "";
  });
});

const sceneObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const scene = entry.target.dataset.scene;
      if (!scene) return;
      body.dataset.scene = scene;
      sceneSlides.forEach((slide) => {
        slide.classList.toggle("is-active", slide.dataset.scene === scene);
      });
      transitionPanels.forEach((panel) => {
        panel.classList.toggle("is-active", panel === entry.target);
      });
    });
  },
  {
    threshold: 0.45,
    rootMargin: "-10% 0px -35% 0px",
  }
);

sceneSections.forEach((section) => sceneObserver.observe(section));

function updateSectionTransitions() {
  const viewportCenter = window.innerHeight / 2;

  transitionPanels.forEach((panel) => {
    const rect = panel.getBoundingClientRect();
    const panelCenter = rect.top + rect.height / 2;
    const offset = (panelCenter - viewportCenter) / window.innerHeight;
    const distance = Math.min(Math.abs(offset) * 1.45, 1);
    const focus = Math.max(0, 1 - distance);

    panel.style.setProperty("--section-focus", focus.toFixed(3));
    panel.style.setProperty("--section-offset", offset.toFixed(3));
    panel.classList.toggle("is-near", focus > 0.45);
  });
}

window.addEventListener("scroll", updateSectionTransitions, { passive: true });
window.addEventListener("resize", updateSectionTransitions);
updateSectionTransitions();

let motionEnabled = true;
motionToggle.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  body.classList.toggle("motion-paused", !motionEnabled);
  motionToggle.textContent = motionEnabled ? "Motion On" : "Motion Off";
  motionToggle.classList.toggle("is-active", motionEnabled);
});
motionToggle.classList.add("is-active");

let audioContext;
let masterGain;
let oscillators = [];
let ambientEnabled = false;

soundToggle.addEventListener("click", async () => {
  if (!ambientEnabled) {
    await startAmbient();
  } else {
    stopAmbient();
  }
});

async function startAmbient() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0.018;
    masterGain.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }

  const frequencies = [174.61, 220, 261.63];
  oscillators = frequencies.map((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = index === 1 ? "triangle" : "sine";
    oscillator.frequency.value = frequency;
    gain.gain.value = index === 1 ? 0.008 : 0.006;
    oscillator.connect(gain);
    gain.connect(masterGain);
    oscillator.start();
    return { oscillator, gain };
  });

  ambientEnabled = true;
  soundToggle.textContent = "Ambient On";
  soundToggle.classList.add("is-active");
}

function stopAmbient() {
  oscillators.forEach(({ oscillator, gain }) => {
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.25);
    oscillator.stop(audioContext.currentTime + 0.3);
  });
  oscillators = [];
  ambientEnabled = false;
  soundToggle.textContent = "Ambient Off";
  soundToggle.classList.remove("is-active");
}

document.querySelectorAll("[data-gallery]").forEach((card) => {
  card.addEventListener("click", () => openGallery(card.dataset.gallery));
});

document.querySelectorAll("[data-close-modal]").forEach((item) => {
  item.addEventListener("click", closeGallery);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && galleryModal.classList.contains("is-open")) {
    closeGallery();
  }
});

function openGallery(key) {
  const gallery = content.galleries[key];
  if (!gallery) return;

  galleryEyebrow.textContent = gallery.eyebrow;
  galleryTitle.textContent = gallery.title;
  galleryDescription.textContent = gallery.description;
  galleryGrid.innerHTML = gallery.items
    .map(
      (item) => `
        <figure class="gallery-item">
          <img src="${item.src}" alt="${item.alt}" loading="lazy" />
          <figcaption class="gallery-caption">${item.caption}</figcaption>
        </figure>
      `
    )
    .join("");

  galleryModal.classList.add("is-open");
  galleryModal.setAttribute("aria-hidden", "false");
  body.classList.add("modal-open");
}

function closeGallery() {
  galleryModal.classList.remove("is-open");
  galleryModal.setAttribute("aria-hidden", "true");
  body.classList.remove("modal-open");
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`已复制：${value}`);
    } catch (error) {
      showToast("复制失败，请手动复制");
    }
  });
});

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1800);
}
