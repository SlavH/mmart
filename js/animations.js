/* animations.js — Intersection Observer scroll reveals + hover effects.
   Zero dependencies, hardware-accelerated, respects prefers-reduced-motion. */

const ANIM = (() => {
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const observerOptions = {
    threshold: 0.12,
    rootMargin: "0px 0px -60px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const init = () => {
    if (REDUCED) {
      // Still reveal, but without motion
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        el.classList.add("revealed");
        el.style.transition = "none";
      });
      return;
    }

    // Stagger children of staggered containers
    document.querySelectorAll("[data-stagger]").forEach((container) => {
      const children = container.querySelectorAll("[data-reveal]");
      children.forEach((child, idx) => {
        child.style.transitionDelay = `${idx * 60}ms`;
        observer.observe(child);
      });
    });

    // Single reveals
    document.querySelectorAll("[data-reveal]:not([data-stagger] *)").forEach((el) => {
      observer.observe(el);
    });

    // Hover lift on gallery figures
    document.querySelectorAll("figure.gallery-img, figure.slot, .editorial-item figure").forEach((fig) => {
      fig.addEventListener("mouseenter", () => fig.classList.add("lifted"));
      fig.addEventListener("mouseleave", () => fig.classList.remove("lifted"));
    });
  };

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => ANIM.init());
