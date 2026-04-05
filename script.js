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
const galleryPanel = document.querySelector(".gallery-panel");
let galleryAutoplayTimer = null;
const toast = document.getElementById("toast");
const sceneSlides = document.querySelectorAll(".scene-slide");
const sceneSections = document.querySelectorAll("[data-scene]");
const transitionPanels = document.querySelectorAll(".section-shell, .section-band");
const typedWordElements = document.querySelectorAll("[data-typed-words]");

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

function setupTypedWords() {
  typedWordElements.forEach((element, elementIndex) => {
    const words = (element.dataset.typedWords || "")
      .split("|")
      .map((word) => word.trim())
      .filter(Boolean);

    if (!words.length) return;

    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const tick = () => {
      const currentWord = words[wordIndex];
      element.textContent = currentWord.slice(0, charIndex);

      let delay = isDeleting ? 55 : 95;

      if (!isDeleting && charIndex < currentWord.length) {
        charIndex += 1;
      } else if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        delay = 1400;
      } else if (isDeleting && charIndex > 0) {
        charIndex -= 1;
      } else {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 280;
      }

      window.setTimeout(tick, delay);
    };

    window.setTimeout(tick, 500 + elementIndex * 420);
  });
}

setupTypedWords();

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

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderGalleryItems(items) {
  return items
    .map(
      (item) => `
        <figure class="gallery-item">
          <img src="${item.src}" alt="${item.alt}" loading="lazy" />
          <figcaption class="gallery-caption">${item.caption}</figcaption>
        </figure>
      `
    )
    .join("");
}

function renderGallerySections(sections) {
  return `
    <div class="gallery-showcase" data-gallery-slider>
      <aside class="gallery-showcase-nav">
        <p class="gallery-showcase-kicker">Chapter Navigation</p>
        <div class="gallery-slider-tabs" role="tablist" aria-label="Football gallery sections">
          ${sections
            .map(
              (section, index) => `
                <button
                  class="gallery-tab${index === 0 ? " is-active" : ""}"
                  type="button"
                  role="tab"
                  aria-selected="${index === 0 ? "true" : "false"}"
                  data-slide-to="${index}"
                >
                  <span class="gallery-tab-index">${String(index + 1).padStart(2, "0")}</span>
                  <span class="gallery-tab-label">${section.label}</span>
                </button>
              `
            )
            .join("")}
        </div>

        <div class="gallery-slider-controls">
          <button class="gallery-nav" type="button" data-gallery-prev aria-label="Previous section">上一章</button>
          <span class="gallery-slider-status"><span data-gallery-current>01</span> / ${String(sections.length).padStart(2, "0")}</span>
          <button class="gallery-nav" type="button" data-gallery-next aria-label="Next section">下一章</button>
        </div>
      </aside>

      <div class="gallery-showcase-stage">
        <div class="gallery-slider-track" data-gallery-track>
          ${sections
            .map(
              (section) => `
                <section class="gallery-slide">
                  <div class="gallery-slide-copy">
                    <p class="eyebrow">${section.label}</p>
                    <h4>${section.title}</h4>
                    <p>${section.description}</p>
                  </div>

                  <div class="gallery-slide-visual">
                    <figure class="gallery-feature">
                      <img
                        src="${section.items[0].src}"
                        alt="${section.items[0].alt}"
                        loading="lazy"
                        data-feature-image
                      />
                      <figcaption class="gallery-feature-caption" data-feature-caption>
                        ${section.items[0].caption}
                      </figcaption>
                    </figure>

                    <div class="gallery-thumb-strip">
                      ${section.items
                        .map(
                          (item, index) => `
                            <button
                              class="gallery-thumb${index === 0 ? " is-active" : ""}"
                              type="button"
                              data-thumb-index="${index}"
                              data-thumb-src="${escapeAttribute(item.src)}"
                              data-thumb-alt="${escapeAttribute(item.alt)}"
                              data-thumb-caption="${escapeAttribute(item.caption)}"
                            >
                              <img src="${item.src}" alt="${item.alt}" loading="lazy" />
                              <span>${String(index + 1).padStart(2, "0")}</span>
                            </button>
                          `
                        )
                        .join("")}
                    </div>
                  </div>
                </section>
              `
            )
            .join("")}
        </div>
      </div>
    </div>
  `;
}

function bindGallerySlider() {
  const slider = galleryGrid.querySelector("[data-gallery-slider]");
  if (!slider) return;

  const track = slider.querySelector("[data-gallery-track]");
  const tabs = [...slider.querySelectorAll("[data-slide-to]")];
  const prevButton = slider.querySelector("[data-gallery-prev]");
  const nextButton = slider.querySelector("[data-gallery-next]");
  const currentIndicator = slider.querySelector("[data-gallery-current]");
  const slides = [...slider.querySelectorAll(".gallery-slide")];
  const slideCount = tabs.length;
  let currentIndex = 0;
  let isPaused = false;

  const goTo = (index) => {
    currentIndex = (index + slideCount) % slideCount;
    updateSlider();
  };

  const bindSlideThumbs = (slide) => {
    const featureImage = slide.querySelector("[data-feature-image]");
    const featureCaption = slide.querySelector("[data-feature-caption]");
    const thumbs = [...slide.querySelectorAll(".gallery-thumb")];
    let activeThumbIndex = 0;

    const setActiveThumb = (thumb) => {
      thumbs.forEach((item) => item.classList.toggle("is-active", item === thumb));
      featureImage.src = thumb.dataset.thumbSrc;
      featureImage.alt = thumb.dataset.thumbAlt;
      featureCaption.textContent = thumb.dataset.thumbCaption;
      activeThumbIndex = Number(thumb.dataset.thumbIndex || 0);
    };

    thumbs.forEach((thumb) => {
      thumb.addEventListener("mouseenter", () => setActiveThumb(thumb));
      thumb.addEventListener("focus", () => setActiveThumb(thumb));
      thumb.addEventListener("click", () => setActiveThumb(thumb));
    });

    return {
      count: thumbs.length,
      getActiveIndex: () => activeThumbIndex,
      setActiveIndex: (index) => setActiveThumb(thumbs[index]),
    };
  };

  const updateSlider = () => {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    tabs.forEach((tab, index) => {
      const isActive = index === currentIndex;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    if (currentIndicator) {
      currentIndicator.textContent = String(currentIndex + 1).padStart(2, "0");
    }

    if (prevButton) prevButton.disabled = false;
    if (nextButton) nextButton.disabled = false;
  };

  const controllers = slides.map(bindSlideThumbs);

  const clearAutoplay = () => {
    clearInterval(galleryAutoplayTimer);
    galleryAutoplayTimer = null;
  };

  const startAutoplay = () => {
    clearAutoplay();
    galleryAutoplayTimer = setInterval(() => {
      if (isPaused) return;
      const controller = controllers[currentIndex];
      if (!controller || controller.count === 0) return;

      const nextThumbIndex = controller.getActiveIndex() + 1;
      if (nextThumbIndex < controller.count) {
        controller.setActiveIndex(nextThumbIndex);
      } else {
        controller.setActiveIndex(0);
        goTo(currentIndex + 1);
      }
    }, 2600);
  };

  tabs.forEach((tab) => {
    const targetIndex = Number(tab.dataset.slideTo || 0);
    tab.addEventListener("click", () => goTo(targetIndex));
    tab.addEventListener("mouseenter", () => goTo(targetIndex));
    tab.addEventListener("focus", () => goTo(targetIndex));
  });

  prevButton?.addEventListener("click", () => {
    if (currentIndex === 0) return;
    goTo(currentIndex - 1);
  });

  nextButton?.addEventListener("click", () => {
    goTo(currentIndex + 1);
  });

  slider.addEventListener("mouseenter", () => {
    isPaused = true;
  });

  slider.addEventListener("mouseleave", () => {
    isPaused = false;
  });

  slider.addEventListener("focusin", () => {
    isPaused = true;
  });

  slider.addEventListener("focusout", () => {
    isPaused = false;
  });

  updateSlider();
  startAutoplay();
}

function openGallery(key) {
  const gallery = content.galleries[key];
  if (!gallery) return;

  galleryEyebrow.textContent = gallery.eyebrow;
  galleryTitle.textContent = gallery.title;
  galleryDescription.textContent = gallery.description;
  galleryGrid.innerHTML = gallery.sections
    ? renderGallerySections(gallery.sections)
    : renderGalleryItems(gallery.items);
  galleryPanel.classList.toggle("has-sections", Boolean(gallery.sections));
  galleryModal.classList.toggle("is-football", key === "football");

  galleryModal.classList.add("is-open");
  galleryModal.setAttribute("aria-hidden", "false");
  body.classList.add("modal-open");

  if (gallery.sections) {
    bindGallerySlider();
  }
}

function closeGallery() {
  clearInterval(galleryAutoplayTimer);
  galleryAutoplayTimer = null;
  galleryModal.classList.remove("is-open");
  galleryModal.classList.remove("is-football");
  galleryModal.setAttribute("aria-hidden", "true");
  body.classList.remove("modal-open");
  galleryPanel.classList.remove("has-sections");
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

const initialGallery = new URLSearchParams(window.location.search).get("gallery");
if (initialGallery && content.galleries[initialGallery]) {
  window.addEventListener("load", () => {
    openGallery(initialGallery);
  });
}
