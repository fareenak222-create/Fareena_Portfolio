/* =========================================================
   FAREENA KHAN - PORTFOLIO SCRIPT
========================================================= */

(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================
     THEME TOGGLE (dark / light)
  ========================= */

  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f4f7fe" : "#0b1120");
    themeToggle.setAttribute("aria-pressed", theme === "light");
  }

  applyTheme(root.getAttribute("data-theme") || "dark");

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
  });

  /* =========================
     MOBILE NAV MENU
  ========================= */

  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  const menuIcon = menuBtn.querySelector("i");

  function setMenu(open) {
    navLinks.classList.toggle("active", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuIcon.className = open ? "fas fa-xmark" : "fas fa-bars";
  }

  menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("active")));

  // close menu on link click
  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });

  // close menu on outside click / Escape
  document.addEventListener("click", e => {
    if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* =========================
     SMOOTH SCROLL (anchors)
  ========================= */

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const id = this.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top: Math.max(0, id === "#home" ? 0 : top), behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* =========================
     SCROLL REVEAL (staggered)
  ========================= */

  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  // stagger siblings inside the same grid / group
  document.querySelectorAll(
    ".skills-container, .project-container, .about-side, .timeline, .contact-box, .hero-text"
  ).forEach(group => {
    group.querySelectorAll(":scope > .reveal").forEach((el, i) => {
      el.style.setProperty("--delay", (i * 0.09).toFixed(2) + "s");
    });
  });

  function showAll() {
    revealEls.forEach(el => el.classList.add("active"));
  }

  function checkReveal() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealEls.forEach(el => {
      if (!el.classList.contains("active") && el.getBoundingClientRect().top < vh - 40) {
        el.classList.add("active");
      }
    });
  }

  if (reduceMotion) {
    showAll();
  } else {
    // enable hidden start-state only now that the reveal logic is running
    root.classList.add("js-ready");
    checkReveal();
    window.addEventListener("scroll", checkReveal, { passive: true });
    window.addEventListener("resize", checkReveal);
    window.addEventListener("load", checkReveal);
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) entry.target.classList.add("active");
        });
      }, { threshold: 0.05 });
      revealEls.forEach(el => revealObserver.observe(el));
    }
    // failsafe: never leave content hidden
    setTimeout(showAll, 4000);
  }

  /* =========================
     TYPING ANIMATION
  ========================= */

  const textArray = [
    "Front-End Developer",
    "Web Designer",
    "React Learner",
    "UI Enthusiast"
  ];

  const typingElement = document.getElementById("typing-text");
  let index = 0;
  let charIndex = 0;

  function typeEffect() {
    const word = textArray[index];
    if (charIndex < word.length) {
      typingElement.textContent = word.substring(0, ++charIndex);
      setTimeout(typeEffect, 90);
    } else {
      setTimeout(eraseEffect, 1600);
    }
  }

  function eraseEffect() {
    if (charIndex > 0) {
      typingElement.textContent = textArray[index].substring(0, --charIndex);
      setTimeout(eraseEffect, 45);
    } else {
      index = (index + 1) % textArray.length;
      setTimeout(typeEffect, 300);
    }
  }

  if (reduceMotion) {
    typingElement.textContent = textArray[0];
  } else {
    typeEffect();
  }

  /* =========================
     NAVBAR: SCROLLED STATE, ACTIVE LINK,
     PROGRESS BAR, BACK-TO-TOP
  ========================= */

  const navbar = document.getElementById("navbar");
  const progress = document.getElementById("scrollProgress");
  const toTop = document.getElementById("toTop");
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-links a:not(.btn)");

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    navbar.classList.toggle("scrolled", y > 30);
    toTop.classList.toggle("show", y > 600);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";

    // active section
    let current = "home";
    sections.forEach(section => {
      if (y >= section.offsetTop - 140) current = section.id;
    });
    if (max > 0 && y >= max - 4) current = sections[sections.length - 1].id;

    navItems.forEach(link => {
      link.classList.toggle("active-link", link.getAttribute("href") === "#" + current);
    });
  }

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onScroll);
  onScroll();

  toTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* =========================
     CARD SPOTLIGHT (follows cursor)
  ========================= */

  document.querySelectorAll(".glass").forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top) + "px");
    });
  });

})();
