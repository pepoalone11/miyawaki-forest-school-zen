(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("reading-progress");
  const backToTop = document.getElementById("back-to-top");

  function onScroll() {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 40);
    backToTop?.classList.toggle("is-visible", y > 480);
    if (progressBar) {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progressBar.style.width = `${h > 0 ? Math.min(100, (y / h) * 100) : 0}%`;
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* Mobile Shoji Drawer */
  const drawer = document.getElementById("mobile-drawer");
  const menuOpen = document.getElementById("menu-open");
  const menuClose = document.getElementById("menu-close");

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    menuOpen?.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  }
  menuOpen?.addEventListener("click", () => setDrawer(true));
  menuClose?.addEventListener("click", () => setDrawer(false));
  drawer?.addEventListener("click", (e) => { if (e.target === drawer) setDrawer(false); });
  drawer?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));

  /* Hero Background Video */
  const heroVideo = document.querySelector("[data-hero-video]");
  const heroToggle = document.querySelector("[data-hero-toggle]");
  let heroLoaded = false;

  heroToggle?.addEventListener("click", () => {
    if (!heroVideo) return;
    const playLabel = heroToggle.dataset.playLabel || "Play video";
    const pauseLabel = heroToggle.dataset.pauseLabel || "Pause video";
    if (heroVideo.classList.contains("is-playing")) {
      heroVideo.pause();
      heroVideo.classList.remove("is-playing");
      heroToggle.textContent = playLabel;
      heroToggle.setAttribute("aria-pressed", "false");
    } else {
      if (!heroLoaded && heroVideo.dataset.src) {
        heroVideo.src = heroVideo.dataset.src;
        heroLoaded = true;
      }
      heroVideo.play().then(() => {
        heroVideo.classList.add("is-playing");
        heroToggle.textContent = pauseLabel;
        heroToggle.setAttribute("aria-pressed", "true");
      }).catch(() => {});
    }
  });

  /* MFS Channel Video Theater (all 4 languages) */
  const channelGallery = document.querySelector("[data-channel-gallery]");
  if (channelGallery) {
    const screen = channelGallery.querySelector("[data-channel-screen]");
    const titleEl = channelGallery.querySelector("[data-channel-title]");
    const sourceLink = channelGallery.querySelector("[data-channel-source]");
    const sourceLabelEl = channelGallery.querySelector("[data-channel-source-label]");
    const track = channelGallery.querySelector("[data-channel-track]");
    const prevBtn = channelGallery.querySelector("[data-channel-prev]");
    const nextBtn = channelGallery.querySelector("[data-channel-next]");
    const items = Array.from(channelGallery.querySelectorAll("[data-channel-item]"));
    let activeItem = items[0] || null;

    function renderCover(btn) {
      if (!btn || !screen) return;
      activeItem = btn;
      items.forEach((b) => {
        const isCur = b === btn;
        b.classList.toggle("is-active", isCur);
        b.setAttribute("aria-pressed", String(isCur));
      });
      const poster = btn.dataset.poster || btn.dataset.thumbnail || "";
      const title = btn.dataset.title || "";
      const href = btn.dataset.href || btn.dataset.embed || "#";
      const srcLabel = btn.dataset.sourceLabel || "";
      const playLabel = btn.dataset.playLabel || "Play";

      if (titleEl) titleEl.textContent = title;
      if (sourceLink) sourceLink.href = href;
      if (sourceLabelEl && srcLabel) sourceLabelEl.textContent = srcLabel;

      screen.innerHTML = `
        <div class="channel-gallery-cover">
          <img src="${poster}" alt="${title}">
          <button type="button" class="channel-gallery-play" aria-label="${playLabel}">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5-11-6.5Z"/>
            </svg>
          </button>
        </div>
      `;
      screen.querySelector(".channel-gallery-play")?.addEventListener("click", () => {
        const embed = btn.dataset.embed || "";
        if (embed.includes("youtube")) {
          const sep = embed.includes("?") ? "&" : "?";
          screen.innerHTML = `<iframe src="${embed}${sep}autoplay=1" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        } else {
          window.open(href, "_blank", "noopener,noreferrer");
        }
      });
    }

    items.forEach((btn) => btn.addEventListener("click", () => renderCover(btn)));
    if (activeItem) renderCover(activeItem);

    prevBtn?.addEventListener("click", () => track?.scrollBy({ left: -260, behavior: "smooth" }));
    nextBtn?.addEventListener("click", () => track?.scrollBy({ left: 260, behavior: "smooth" }));
  }

  /* Lightbox (Homepage & Gallery) */
  const lightbox = document.querySelector("[data-lightbox]");
  const galleryItems = Array.from(document.querySelectorAll("[data-gallery-item]"));
  if (lightbox && galleryItems.length) {
    const lbImg = lightbox.querySelector("[data-lightbox-image]");
    const lbCap = lightbox.querySelector("[data-lightbox-caption]");
    const lbPrev = lightbox.querySelector("[data-lightbox-prev]");
    const lbNext = lightbox.querySelector("[data-lightbox-next]");
    const lbClose = lightbox.querySelector("[data-lightbox-close]");
    let idx = 0;

    function openLb(i) {
      idx = (i + galleryItems.length) % galleryItems.length;
      const el = galleryItems[idx];
      if (lbImg) {
        lbImg.src = el.dataset.full || el.querySelector("img")?.src || "";
        lbImg.alt = el.dataset.alt || el.querySelector("img")?.alt || "";
      }
      if (lbCap) lbCap.textContent = el.dataset.caption || el.dataset.alt || "";
      lightbox.hidden = false;
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      lbClose?.focus();
    }
    function closeLb() {
      lightbox.classList.remove("is-open");
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    galleryItems.forEach((el, i) => el.addEventListener("click", (e) => { e.preventDefault(); openLb(i); }));
    lbPrev?.addEventListener("click", () => openLb(idx - 1));
    lbNext?.addEventListener("click", () => openLb(idx + 1));
    lbClose?.addEventListener("click", closeLb);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (lightbox.classList.contains("is-open")) closeLb();
        if (drawer?.classList.contains("is-open")) setDrawer(false);
      } else if (lightbox.classList.contains("is-open")) {
        if (e.key === "ArrowLeft") openLb(idx - 1);
        if (e.key === "ArrowRight") openLb(idx + 1);
      }
    });
  } else {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer?.classList.contains("is-open")) setDrawer(false);
    });
  }

  /* Peace Page Image Dialog */
  const peaceDialog = document.querySelector(".peace-image-dialog");
  if (peaceDialog) {
    const dImg = peaceDialog.querySelector("img");
    const dCap = peaceDialog.querySelector("p");
    document.querySelectorAll("[data-peace-preview]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (dImg) dImg.src = a.getAttribute("href") || a.querySelector("img")?.src || "";
        if (dCap) dCap.textContent = a.dataset.caption || a.querySelector("img")?.alt || "";
        peaceDialog.showModal();
      });
    });
    peaceDialog.querySelector(".dialog-close")?.addEventListener("click", () => peaceDialog.close());
    peaceDialog.addEventListener("click", (e) => { if (e.target === peaceDialog) peaceDialog.close(); });
  }

  /* Contact Form Static Notice */
  const contactForm = document.querySelector(".contact-form-card form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = contactForm.querySelector(".contact-result");
      if (result) {
        result.textContent = "miyawakiforestschool@gmail.com · 081-727-3961 / 065-662-4199";
      }
    });
  }

  /* Scroll Reveal & Metrics Count-Up */
  const revealEls = document.querySelectorAll(".reveal");
  const counterEls = document.querySelectorAll("[data-count]");

  function animateCounter(el) {
    const target = Number(String(el.dataset.count).replace(/,/g, ""));
    if (prefersReducedMotion || Number.isNaN(target)) return;
    const start = performance.now();
    const dur = 1000;
    function tick(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-US");
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    document.documentElement.classList.add("js-reveal");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -8px 0px" });
    revealEls.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
      } else {
        io.observe(el);
      }
    });

    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          animateCounter(en.target);
          cio.unobserve(en.target);
        }
      });
    }, { threshold: 0.2 });
    counterEls.forEach((el) => cio.observe(el));
  }
})();
