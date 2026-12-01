document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initMobileMenu();
  initScrollReveal();
  initProjectFilter();
  initCopyEmail();
  initContactForm();
  setCurrentYear();
});

/**
 * Dark / Light Mode toggle (defaults to Dark Mode).
 */
function initThemeToggle() {
  const htmlEl = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");
  if (!toggleBtn) return;

  const updateAriaState = () => {
    const isDark = htmlEl.classList.contains("dark");
    toggleBtn.setAttribute("aria-pressed", String(isDark));
  };

  updateAriaState();

  toggleBtn.addEventListener("click", () => {
    const isDark = htmlEl.classList.toggle("dark");
    localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
    updateAriaState();
  });
}

/**
 * Responsive mobile navigation drawer.
 */
function initMobileMenu() {
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const openIcon = document.getElementById("menu-open-icon");
  const closeIcon = document.getElementById("menu-close-icon");
  const mobileLinks = document.querySelectorAll(".mobile-nav-link");

  if (!menuBtn || !mobileMenu) return;

  const setMenuOpen = (isOpen) => {
    mobileMenu.classList.toggle("hidden", !isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    if (openIcon && closeIcon) {
      openIcon.classList.toggle("hidden", isOpen);
      closeIcon.classList.toggle("hidden", !isOpen);
    }
  };

  menuBtn.addEventListener("click", () => {
    const currentlyHidden = mobileMenu.classList.contains("hidden");
    setMenuOpen(currentlyHidden);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !mobileMenu.classList.contains("hidden")) {
      setMenuOpen(false);
    }
  });
}

/**
 * Subtle fade-in animation when sections/cards enter the viewport.
 */
function initScrollReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  revealItems.forEach((item) => observer.observe(item));
}

/**
 * Project category filter (All, Test Automation, QA & Migration, Tools).
 */
function initProjectFilter() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  if (!filterButtons.length || !projectCards.length) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedFilter = btn.getAttribute("data-filter") || "all";

      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const shouldShow = selectedFilter === "all" || category === selectedFilter;

        if (shouldShow) {
          card.classList.remove("hidden", "filter-animate");
          // Trigger reflow so animation replays cleanly
          void card.offsetWidth;
          card.classList.add("filter-animate", "is-visible");
        } else {
          card.classList.add("hidden");
          card.classList.remove("filter-animate");
        }
      });
    });
  });
}

/**
 * Quick email copy button with clipboard API + fallback.
 */
function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email-btn");
  const emailEl = document.getElementById("contact-email-text");
  const labelEl = document.getElementById("copy-email-label");

  if (!copyBtn || !emailEl || !labelEl) return;

  let resetTimer = null;

  copyBtn.addEventListener("click", async () => {
    const emailText = emailEl.textContent.trim();
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(emailText);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const tempInput = document.createElement("textarea");
      tempInput.value = emailText;
      tempInput.style.position = "fixed";
      tempInput.style.opacity = "0";
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      document.body.removeChild(tempInput);
    }

    labelEl.textContent = copied ? "Tersalin!" : "Gagal Salin";
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      labelEl.textContent = "Salin Email";
    }, 2200);
  });
}

/**
 * Client-side contact form validation and mailto composition.
 */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
      validate: (val) => (val.trim().length >= 2 ? "" : "Nama minimal 2 karakter."),
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate: (val) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(val.trim()) ? "" : "Masukkan alamat email yang valid.";
      },
    },
    subject: {
      input: document.getElementById("subject"),
      error: document.getElementById("subject-error"),
      validate: (val) => (val.trim().length >= 3 ? "" : "Subjek minimal 3 karakter."),
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate: (val) => (val.trim().length >= 10 ? "" : "Pesan minimal 10 karakter."),
    },
  };

  const feedbackEl = document.getElementById("form-feedback");

  const showFieldError = (fieldKey, message) => {
    const { input, error } = fields[fieldKey];
    if (!input || !error) return;
    if (message) {
      error.textContent = message;
      error.classList.remove("hidden");
      input.classList.add("border-rose-500");
    } else {
      error.textContent = "";
      error.classList.add("hidden");
      input.classList.remove("border-rose-500");
    }
  };

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (field.input) {
      field.input.addEventListener("input", () => {
        const msg = field.validate(field.input.value);
        if (!msg) showFieldError(key, "");
      });
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let hasError = false;

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      const msg = field.validate(field.input.value);
      showFieldError(key, msg);
      if (msg) hasError = true;
    });

    if (!feedbackEl) return;

    if (hasError) {
      feedbackEl.textContent = "Mohon perbaiki kolom yang bertanda merah.";
      feedbackEl.className = "text-xs font-medium text-rose-500";
      return;
    }

    const recipient = document.getElementById("contact-email-text")?.textContent.trim() || "irsyadsati4@gmail.com";
    const nameVal = fields.name.input.value.trim();
    const emailVal = fields.email.input.value.trim();
    const subjectVal = fields.subject.input.value.trim();
    const messageVal = fields.message.input.value.trim();

    const mailtoBody = `Halo Irsyad,\n\nNama: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`;
    const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(mailtoBody)}`;

    feedbackEl.textContent = "Validasi berhasil! Membuka aplikasi email Anda...";
    feedbackEl.className = "text-xs font-medium text-emerald-600 dark:text-emerald-400";

    window.location.href = mailtoUrl;
    form.reset();
  });
}

/**
 * Keep copyright year updated automatically.
 */
function setCurrentYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
