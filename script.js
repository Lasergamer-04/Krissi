document.addEventListener("DOMContentLoaded", () => {
  // Modal-Elemente
  const modal = document.getElementById("photo-modal");
  const modalCard = document.getElementById("modal-card");
  const modalImg = document.getElementById("modal-img");
  const modalFrontTitle = document.getElementById("modal-front-title");
  const modalBackText = document.getElementById("modal-back-text");
  const closeBtn = document.querySelector(".close-btn");

  // Blätter-Elemente
  const viewport = document.querySelector(".album-viewport");
  const pages = document.querySelectorAll(".album-page");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  let currentPageIndex = 0;

  // 1. Blätter-Logik
  function updatePageVisibility() {
    pages.forEach((page, index) => {
      const isActive = index === currentPageIndex;
      page.classList.toggle("active", isActive);
      if (isActive) {
        page.scrollTop = 0; // Setzt Scroll-Position auf dem Handy nach oben zurück
      }
    });

    prevBtn.disabled = currentPageIndex === 0;
    nextBtn.disabled = currentPageIndex === pages.length - 1;
  }

  prevBtn.addEventListener("click", () => {
    if (currentPageIndex > 0) {
      currentPageIndex--;
      updatePageVisibility();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (currentPageIndex < pages.length - 1) {
      currentPageIndex++;
      updatePageVisibility();
    }
  });

  // Tastatur-Support
  window.addEventListener("keydown", (e) => {
    if (modal.open) {
      // Im offenen Modal dreht Leertaste die Karte um
      if (e.key === " ") {
        e.preventDefault();
        modalCard.classList.toggle("is-flipped");
      }
      return;
    }
    if (e.key === "ArrowLeft") prevBtn.click();
    if (e.key === "ArrowRight") nextBtn.click();
  });

  // Touch-Swipe für Smartphones
  let touchStartX = 0;
  viewport.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  viewport.addEventListener("touchend", (e) => {
    if (modal.open) return;
    const touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextBtn.click();
      } else {
        prevBtn.click();
      }
    }
  }, { passive: true });

  updatePageVisibility();

  // 2. Lightbox & 3D-Flip
  document.addEventListener("click", (e) => {
    const polaroid = e.target.closest(".polaroid");
    if (!polaroid) return;

    modalImg.src = polaroid.dataset.img;
    modalImg.alt = polaroid.dataset.caption;
    modalFrontTitle.textContent = polaroid.dataset.caption;
    modalBackText.textContent = polaroid.dataset.back;

    modalCard.classList.remove("is-flipped");
    modal.showModal();
  });

  modalCard.addEventListener("click", () => {
    modalCard.classList.toggle("is-flipped");
  });

  closeBtn.addEventListener("click", () => modal.close());

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });

  // 3. Wrapped Audio-Player
  const playBtn = document.getElementById("song-play-btn");
  const audio = document.getElementById("wrapped-audio");
  const vinyl = document.getElementById("vinyl-disc");

  function resetAudioUI() {
    playBtn.textContent = "▶ Anhören";
    vinyl.classList.remove("spinning");
  }

  if (playBtn && audio) {
    playBtn.addEventListener("click", () => {
      if (audio.paused) {
        audio.play();
        playBtn.textContent = "⏸ Pause";
        vinyl.classList.add("spinning");
      } else {
        audio.pause();
        resetAudioUI();
      }
    });

    // Wenn der Song zu Ende gespielt hat
    audio.addEventListener("ended", resetAudioUI);

    // Stoppt Musik automatisch beim Umblättern auf eine andere Seite
    [prevBtn, nextBtn].forEach(btn => {
      btn.addEventListener("click", () => {
        if (!audio.paused) {
          audio.pause();
          resetAudioUI();
        }
      });
    });
  }

  // 0. Zufällige, handgemachte Platzierung für Sticker, Tapes & Polaroids
  const randomBetween = (min, max) => Math.random() * (max - min) + min;
  const isMobile = window.innerWidth <= 980;

  // Sticker, Stamps & Sticky Notes leicht verschieben und drehen
  document.querySelectorAll(".sticker").forEach((sticker) => {
    const offsetX = randomBetween(-16, 16);
    const offsetY = randomBetween(-12, 12);
    const angle = randomBetween(-15, 15);
    const scale = isMobile ? " scale(0.75)" : "";
    sticker.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${angle}deg)${scale}`;
  });

  // Klebestreifen auf den Polaroids (Mitte, Links, Rechts) leicht unterschiedlich kleben
  document.querySelectorAll(".tape").forEach((tape) => {
    const shiftX = randomBetween(-8, 8);
    if (tape.classList.contains("tape-top")) {
      const angle = randomBetween(-7, 7);
      tape.style.transform = `translateX(calc(-50% + ${shiftX}px)) rotate(${angle}deg)`;
    } else if (tape.classList.contains("tape-top-right")) {
      const angle = randomBetween(18, 34);
      tape.style.transform = `translateX(${shiftX}px) rotate(${angle}deg)`;
    } else if (tape.classList.contains("tape-top-left")) {
      const angle = randomBetween(-34, -18);
      tape.style.transform = `translateX(${shiftX}px) rotate(${angle}deg)`;
    }
  });

  // Polaroids selbst minimal variieren
  document.querySelectorAll(".polaroid").forEach((polaroid) => {
    const baseAngle = polaroid.classList.contains("tilt-left")
      ? randomBetween(-4.5, -1.5)
      : randomBetween(1.5, 4.5);
    polaroid.style.transform = `rotate(${baseAngle}deg)`;

    polaroid.addEventListener("mouseenter", () => {
      polaroid.style.transform = "scale(1.05) rotate(0deg)";
    });
    polaroid.addEventListener("mouseleave", () => {
      polaroid.style.transform = `rotate(${baseAngle}deg)`;
    });
  });

  // Nur aktiv, wenn als App / Widget gestartet (?mode=widget)
  const isWidgetMode =
    new URLSearchParams(window.location.search).get("mode") === "widget" ||
    window.matchMedia("(display-mode: standalone)").matches;

  if (isWidgetMode) {
    let isPaused = false;

    // Optional: Kleiner Pause/Play-Button nur im App-Modus
    const pauseBtn = document.createElement("button");
    pauseBtn.textContent = "⏸ Pause";
    Object.assign(pauseBtn.style, {
      position: "fixed",
      top: "1rem",
      right: "1rem",
      zIndex: "20",
      background: "rgba(30, 37, 40, 0.85)",
      color: "#d4af37",
      border: "1px solid rgba(212, 175, 55, 0.5)",
      padding: "6px 14px",
      borderRadius: "99px",
      fontSize: "0.8rem",
      fontWeight: "600",
      cursor: "pointer"
    });
    document.body.appendChild(pauseBtn);

    pauseBtn.addEventListener("click", () => {
      isPaused = !isPaused;
      pauseBtn.textContent = isPaused ? "▶ Weiter" : "⏸ Pause";
    });

    // Startet direkt auf einer zufälligen Seite und wechselt alle 5 Sekunden
    const jumpRandom = () => {
      if (isPaused || modal.open) return;
      let nextIndex;
      do {
        nextIndex = Math.floor(Math.random() * pages.length);
      } while (nextIndex === currentPageIndex && pages.length > 1);
      currentPageIndex = nextIndex;
      updatePageVisibility();
    };

    jumpRandom();
    setInterval(jumpRandom, 5000);
  }

});