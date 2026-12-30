document.addEventListener("DOMContentLoaded", () => {
  // 0. Loading animation trigger
  window.requestAnimationFrame(() => {
    document.body.classList.add("is-loaded");
  });

  // Helper: Toggle squash animation
  const triggerSquash = (el) => {
    if (!el) return;
    el.classList.remove("is-squashing");
    void el.offsetWidth;
    el.classList.add("is-squashing");
  };

  // 1. Dynamic footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Dark mode toggle (persisted in localStorage)
  const themeToggle = document.getElementById("theme-toggle");
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("ms-theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    rootEl.setAttribute("data-theme", isDark ? "dark" : "light");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
    }
  };

  applyTheme(savedTheme || (systemDark ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = rootEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem("ms-theme", nextTheme);
      triggerSquash(themeToggle);
    });
  }

  // 3. Scroll progress bar, sticky header shadow & back-to-top button
  const scrollProgress = document.getElementById("scroll-progress");
  const siteHeader = document.querySelector(".site-header");
  const backToTop = document.getElementById("back-to-top");

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${percent}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 16);
    }
    if (backToTop) {
      backToTop.hidden = scrollTop < 360;
    }
  };

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 4. Mobile navigation drawer
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      menuToggle.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
    };

    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileMenu.hidden = expanded;
      triggerSquash(menuToggle);
      if (!expanded) {
        mobileMenu.classList.remove("is-opening");
        void mobileMenu.offsetWidth;
        mobileMenu.classList.add("is-opening");
      }
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
  }

  // 5. Site search
  const searchToggle = document.getElementById("search-toggle");
  const searchBar = document.getElementById("site-search-bar");
  const searchInput = document.getElementById("site-search-input");
  const searchClear = document.getElementById("search-clear");
  const searchResults = document.getElementById("search-results");

  const buildSearchIndex = () => {
    const entries = [];
    document.querySelectorAll(".service-card").forEach((el) => {
      const title = el.querySelector("h3")?.textContent?.trim() || "";
      entries.push({ title, tag: "Collection", href: "#services", text: el.textContent.toLowerCase() });
    });
    document.querySelectorAll(".sample-card").forEach((el) => {
      const title = el.querySelector("h3")?.textContent?.trim() || "";
      entries.push({ title, tag: "Sample", href: "#samples", text: el.textContent.toLowerCase() });
    });
    document.querySelectorAll(".faq-item").forEach((el) => {
      const title = el.querySelector(".faq-trigger span")?.textContent?.trim() || "";
      entries.push({ title, tag: "FAQ", href: "#faq", text: el.textContent.toLowerCase() });
    });
    return entries;
  };

  const searchIndex = buildSearchIndex();

  const renderSearchResults = (query) => {
    if (!searchResults) return;
    const clean = query.trim().toLowerCase();
    searchResults.innerHTML = "";
    if (!clean) return;

    const matches = searchIndex.filter((item) => item.text.includes(clean)).slice(0, 6);
    if (matches.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = `No matches found for "${query.trim()}". Try "wedding", "birthday", "sangeet", or "turnaround".`;
      searchResults.appendChild(empty);
      return;
    }

    matches.forEach((match) => {
      const link = document.createElement("a");
      link.href = match.href;
      link.className = "search-result-item";
      link.innerHTML = `<span>${match.title}</span><span class="search-result-tag">${match.tag}</span>`;
      link.addEventListener("click", () => {
        if (searchBar && searchToggle) {
          searchBar.hidden = true;
          searchToggle.setAttribute("aria-expanded", "false");
        }
      });
      searchResults.appendChild(link);
    });
  };

  if (searchToggle && searchBar && searchInput) {
    searchToggle.addEventListener("click", () => {
      const willOpen = searchBar.hidden;
      searchBar.hidden = !willOpen;
      searchToggle.setAttribute("aria-expanded", String(willOpen));
      triggerSquash(searchToggle);
      if (willOpen) {
        searchBar.classList.remove("is-opening");
        void searchBar.offsetWidth;
        searchBar.classList.add("is-opening");
        searchInput.focus();
      }
    });

    searchInput.addEventListener("input", (event) => {
      renderSearchResults(event.target.value);
    });
  }

  if (searchClear && searchInput) {
    searchClear.addEventListener("click", () => {
      searchInput.value = "";
      renderSearchResults("");
      searchInput.focus();
    });
  }

  // 6. Interactive engagement phase tabs + Tab Pill Glide
  const phaseTabsWrap = document.querySelector(".phase-tabs");
  const phaseTabs = Array.from(document.querySelectorAll(".phase-tab"));
  const phasePanels = Array.from(document.querySelectorAll(".phase-panel"));
  let tabGlide = null;

  const moveTabGlide = (targetTab) => {
    if (!tabGlide || !targetTab) return;
    tabGlide.style.width = `${targetTab.offsetWidth}px`;
    tabGlide.style.height = `${targetTab.offsetHeight}px`;
    tabGlide.style.transform = `translate3d(${targetTab.offsetLeft}px, ${targetTab.offsetTop}px, 0)`;
  };

  if (phaseTabsWrap && phaseTabs.length > 0) {
    tabGlide = document.createElement("span");
    tabGlide.className = "tab-glide";
    tabGlide.setAttribute("aria-hidden", "true");
    phaseTabsWrap.prepend(tabGlide);
    phaseTabsWrap.classList.add("has-glide");
    const activeTab = phaseTabs.find((t) => t.classList.contains("is-active")) || phaseTabs[0];
    window.requestAnimationFrame(() => moveTabGlide(activeTab));
    window.addEventListener("resize", () => {
      const current = phaseTabs.find((t) => t.classList.contains("is-active")) || phaseTabs[0];
      moveTabGlide(current);
    });
  }

  const activatePhase = (targetTab) => {
    const targetId = targetTab.getAttribute("aria-controls");

    phaseTabs.forEach((tab) => {
      const isTarget = tab === targetTab;
      tab.classList.toggle("is-active", isTarget);
      tab.setAttribute("aria-selected", String(isTarget));
    });

    moveTabGlide(targetTab);

    phasePanels.forEach((panel) => {
      const isMatch = panel.id === targetId;
      panel.classList.toggle("is-active", isMatch);
      panel.hidden = !isMatch;
    });
  };

  phaseTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activatePhase(tab));

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + direction + phaseTabs.length) % phaseTabs.length;
      phaseTabs[nextIndex].focus();
      activatePhase(phaseTabs[nextIndex]);
    });
  });

  // 7. Service & Sample card inquiry shortcut -> pre-fills contact form
  const serviceButtons = document.querySelectorAll(".select-service-btn");
  const serviceSelect = document.getElementById("service-interest");
  const notesInput = document.getElementById("project-notes");
  const nameInput = document.getElementById("client-name");
  const contactSection = document.getElementById("contact");

  serviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenService = btn.dataset.service;
      const chosenStyle = btn.dataset.style;
      if (serviceSelect && chosenService) {
        serviceSelect.value = chosenService;
      }
      if (notesInput && chosenStyle) {
        notesInput.value = `I would like an invitation inspired by your "${chosenStyle}" style. Event details: `;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
      if (nameInput) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  // 8. Sample gallery category filters
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const sampleCards = Array.from(document.querySelectorAll(".sample-card"));

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter || "all";

      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });

      sampleCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.hidden = !matches;
        if (matches) {
          card.classList.add("is-visible");
        }
      });
    });
  });

  // 9. Expandable FAQ accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute("aria-expanded", String(!expanded));
      triggerSquash(trigger.querySelector(".faq-icon"));
      if (panel) {
        panel.hidden = expanded;
      }
    });
  });

  // 10. Copy email button
  const copyButtons = document.querySelectorAll(".copy-btn");
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy || "";
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        }
        btn.textContent = "Copied!";
        btn.classList.add("is-copied");
        window.setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 2000);
      } catch {
        btn.textContent = text;
      }
    });
  });

  // 11. Password visibility toggle
  const passwordInput = document.getElementById("proof-passcode");
  const passwordToggle = document.getElementById("password-toggle");
  if (passwordInput && passwordToggle) {
    passwordToggle.addEventListener("click", () => {
      const isHidden = passwordInput.type === "password";
      passwordInput.type = isHidden ? "text" : "password";
      passwordToggle.textContent = isHidden ? "Hide" : "Show";
      passwordToggle.setAttribute("aria-pressed", String(isHidden));
      passwordToggle.setAttribute("aria-label", isHidden ? "Hide passcode" : "Show passcode");
      triggerSquash(passwordToggle);
    });
  }

  // 11b. Quick Invite Customizer chips
  const customizerChips = Array.from(document.querySelectorAll(".customizer-chip"));
  const customizerSummary = document.getElementById("customizer-summary");
  const customizerState = {
    format: "Static E-Card",
    palette: "Rose Gold & Blush",
    mood: "Romantic Instrumental",
  };

  const updateCustomizerSummary = () => {
    if (customizerSummary) {
      customizerSummary.textContent = `Selected: ${customizerState.format} · ${customizerState.palette} · ${customizerState.mood}`;
    }
  };

  customizerChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const group = chip.dataset.group;
      const value = chip.dataset.value;
      if (!group || !value) return;

      customizerState[group] = value;
      customizerChips
        .filter((c) => c.dataset.group === group)
        .forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-selected", active);
          c.setAttribute("aria-pressed", String(active));
        });

      triggerSquash(chip);
      updateCustomizerSummary();
    });
  });

  // 12. UTM parameter tracking
  const utmKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  const params = new URLSearchParams(window.location.search);
  const trackedUtm = {};

  utmKeys.forEach((key) => {
    const fromUrl = params.get(key);
    if (fromUrl) {
      sessionStorage.setItem(key, fromUrl);
    }
    const value = fromUrl || sessionStorage.getItem(key) || "";
    if (value) {
      trackedUtm[key] = value;
    }
    const hiddenInput = document.querySelector(`input[name="${key}"]`);
    if (hiddenInput) {
      hiddenInput.value = value;
    }
  });

  // 13. Inquiry form validation (error/success states) & Confirmation Modal
  const inquiryForm = document.getElementById("inquiry-form");
  const formStatus = document.getElementById("form-status");
  const confirmModal = document.getElementById("confirm-modal");
  const modalMessage = document.getElementById("modal-message");
  const modalUtmNote = document.getElementById("modal-utm-note");
  const modalClose = document.getElementById("modal-close");

  const openConfirmModal = (summaryText) => {
    if (!confirmModal || !modalMessage) return;
    modalMessage.textContent = summaryText;

    const utmPairs = Object.entries(trackedUtm).map(([k, v]) => `${k}=${v}`);
    if (modalUtmNote) {
      if (utmPairs.length > 0) {
        modalUtmNote.textContent = `Campaign attribution: ${utmPairs.join(" · ")}`;
        modalUtmNote.hidden = false;
      } else {
        modalUtmNote.hidden = true;
      }
    }

    confirmModal.hidden = false;
    if (modalClose) {
      modalClose.focus();
    }
  };

  const closeConfirmModal = () => {
    if (confirmModal) {
      confirmModal.hidden = true;
    }
  };

  if (modalClose) {
    modalClose.addEventListener("click", closeConfirmModal);
  }
  if (confirmModal) {
    confirmModal.addEventListener("click", (event) => {
      if (event.target === confirmModal) {
        closeConfirmModal();
      }
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && confirmModal && !confirmModal.hidden) {
      closeConfirmModal();
    }
  });

  if (inquiryForm && formStatus) {
    const emailInput = inquiryForm.email;
    const submitBtn = inquiryForm.querySelector('button[type="submit"]');
    let submitLabel = null;
    const defaultSubmitText = submitBtn ? submitBtn.textContent.trim() : "Send Invitation Request";

    if (submitBtn) {
      submitBtn.classList.add("btn-progress");
      submitLabel = document.createElement("span");
      submitLabel.textContent = defaultSubmitText;
      submitBtn.textContent = "";
      submitBtn.appendChild(submitLabel);
    }

    const setFieldState = (field, isValid) => {
      if (!field) return;
      field.setAttribute("aria-invalid", String(!isValid));
      field.classList.toggle("is-valid", isValid);
    };

    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = inquiryForm.name.value.trim();
      const email = emailInput.value.trim();
      const service = inquiryForm.service.value;
      const eventDate = inquiryForm.eventDate ? inquiryForm.eventDate.value : "";
      const notes = inquiryForm.notes.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      const validName = Boolean(name);
      const validEmail = emailPattern.test(email);
      const validNotes = Boolean(notes);

      setFieldState(inquiryForm.name, validName);
      setFieldState(emailInput, validEmail);
      setFieldState(inquiryForm.notes, validNotes);

      if (!validName || !validEmail || !validNotes) {
        formStatus.textContent =
          "Please fill in your name, a valid email address, and a few details about your celebration.";
        formStatus.className = "form-status is-error";
        triggerSquash(submitBtn);
        return;
      }

      const dateNote = eventDate ? ` for ${eventDate}` : "";
      const customNote = ` (${customizerState.format}, ${customizerState.palette}, ${customizerState.mood})`;
      const successMessage = `Thank you, ${name}! Your ${service}${customNote} request${dateNote} is ready—MS Creation will reply to ${email} shortly with sample themes and pricing.`;

      const finishSubmit = () => {
        formStatus.textContent = successMessage;
        formStatus.className = "form-status is-success";
        inquiryForm.reset();
        [inquiryForm.name, emailInput, inquiryForm.notes].forEach((field) => {
          field.removeAttribute("aria-invalid");
          field.classList.remove("is-valid");
        });
        openConfirmModal(successMessage);
        if (submitBtn && submitLabel) {
          submitBtn.classList.remove("is-progressing", "is-progress-done");
          submitBtn.disabled = false;
          submitLabel.textContent = defaultSubmitText;
        }
      };

      if (submitBtn && submitLabel) {
        submitBtn.disabled = true;
        submitLabel.textContent = "Preparing request...";
        submitBtn.classList.add("is-progressing");
        window.setTimeout(() => {
          submitBtn.classList.add("is-progress-done");
          submitLabel.textContent = "Request Ready";
          window.setTimeout(finishSubmit, 220);
        }, 560);
      } else {
        finishSubmit();
      }
    });
  }

  // 14. Simple cookie banner
  const cookieBanner = document.getElementById("cookie-banner");
  const cookieAccept = document.getElementById("cookie-accept");
  const cookieEssential = document.getElementById("cookie-essential");

  if (cookieBanner && !localStorage.getItem("ms-cookie-consent")) {
    cookieBanner.hidden = false;
  }

  const dismissCookies = (choice) => {
    localStorage.setItem("ms-cookie-consent", choice);
    if (cookieBanner) {
      cookieBanner.hidden = true;
    }
  };

  if (cookieAccept) {
    cookieAccept.addEventListener("click", () => dismissCookies("accepted"));
  }
  if (cookieEssential) {
    cookieEssential.addEventListener("click", () => dismissCookies("essential"));
  }

  // 15. Skeleton handoff on image frames
  document.querySelectorAll(".media-frame, .invite-mockup.has-photo").forEach((frame) => {
    const img = frame.querySelector("img");
    if (!img) return;
    const markReady = () => {
      frame.classList.remove("is-skeleton");
      frame.classList.add("is-img-ready");
    };
    if (img.complete && img.naturalWidth > 0) {
      markReady();
    } else {
      frame.classList.add("is-skeleton");
      img.addEventListener("load", markReady, { once: true });
      img.addEventListener("error", markReady, { once: true });
    }
  });

  // 16. Liquid Heart favorite buttons on sample cards
  let likedSamples = [];
  try {
    likedSamples = JSON.parse(localStorage.getItem("ms-liked-samples") || "[]");
  } catch {
    likedSamples = [];
  }

  document.querySelectorAll(".sample-card").forEach((card, idx) => {
    const mockup = card.querySelector(".invite-mockup");
    const title = card.querySelector("h3")?.textContent?.trim() || `Sample ${idx + 1}`;
    if (!mockup) return;

    const clipId = `heart-clip-${idx}`;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "liquid-heart";
    const isLiked = likedSamples.includes(title);
    btn.classList.toggle("is-liked", isLiked);
    btn.setAttribute("aria-pressed", String(isLiked));
    btn.setAttribute("aria-label", `Save ${title} to favorites`);
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="${clipId}"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></clipPath></defs><rect class="heart-liquid-fill" x="0" y="0" width="24" height="24" fill="currentColor" clip-path="url(#${clipId})"/><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    btn.addEventListener("click", (event) => {
      event.preventDefault();
      const nextLiked = !btn.classList.contains("is-liked");
      btn.classList.toggle("is-liked", nextLiked);
      btn.setAttribute("aria-pressed", String(nextLiked));
      if (nextLiked && !likedSamples.includes(title)) {
        likedSamples.push(title);
      } else if (!nextLiked) {
        likedSamples = likedSamples.filter((item) => item !== title);
      }
      localStorage.setItem("ms-liked-samples", JSON.stringify(likedSamples));
    });

    mockup.appendChild(btn);
  });

  // 17. Magnetic buttons & Velocity tilt (pointer-fine & motion-allowed)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  if (finePointer && !prefersReducedMotion) {
    document.querySelectorAll(".btn-primary, .floating-contact").forEach((btn) => {
      btn.classList.add("is-magnetic");
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
        const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    document.querySelectorAll(".sample-card, .service-card").forEach((card) => {
      let lastX = null;
      card.addEventListener("pointermove", (event) => {
        if (lastX === null) {
          lastX = event.clientX;
          return;
        }
        const vx = event.clientX - lastX;
        lastX = event.clientX;
        const tilt = Math.max(-3, Math.min(3, vx * 0.16));
        card.style.transform = `translateY(-3px) rotate(${tilt.toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        lastX = null;
        card.style.transform = "";
      });
    });
  }

  // 18. Scroll reveal with reduced-motion respect
  const revealElements = document.querySelectorAll(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -36px 0px",
    }
  );

  revealElements.forEach((el) => observer.observe(el));
});
