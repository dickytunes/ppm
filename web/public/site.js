(() => {
  "use strict";
  const mast = document.querySelector(".mast");
  const menu = mast.querySelector(".menu");
  const nav = mast.querySelector("nav");
  const compact = matchMedia("(max-width: 47rem)");

  function setMenu(open) {
    mast.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  menu.hidden = false;
  mast.classList.add("enhanced");
  menu.addEventListener("click", () => {
    const opening = !mast.classList.contains("open");
    setMenu(opening);
    if (opening) nav.querySelector("a").focus({ preventScroll: true });
  });
  compact.addEventListener("change", () => setMenu(false));
  nav.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = new URL(link.href);
    const current = new URL(window.location.href);
    if (destination.origin !== current.origin || destination.pathname !== current.pathname || destination.search !== current.search) return;
    const section = document.getElementById(destination.hash.slice(1));
    if (!section) return;

    event.preventDefault();
    setMenu(false);
    // Move focus out of the collapsed dropdown before scrolling. Explicit
    // scrolling also handles selecting a section whose hash is already active.
    const temporaryFocus = !section.hasAttribute("tabindex");
    if (temporaryFocus) {
      section.setAttribute("tabindex", "-1");
      section.addEventListener("blur", () => section.removeAttribute("tabindex"), { once: true });
    }
    section.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start" });
    if (current.hash !== destination.hash) {
      try { history.pushState(null, "", destination.hash); }
      catch { window.location.hash = destination.hash; }
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mast.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!mast.contains(event.target)) setMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!mast.contains(event.target)) setMenu(false);
  });
  window.addEventListener("pageshow", () => setMenu(false));

  const clock = document.querySelector(".uk-time");
  if (clock) {
    const local = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", timeZone: "Europe/London", timeZoneName: "short"
    });
    const updateClock = () => {
      const now = new Date();
      clock.textContent = local.format(now);
      clock.dateTime = now.toISOString();
    };
    updateClock();
    window.setInterval(updateClock, 15000);
  }

  const form = document.querySelector(".contact-form");
  if (!form) return;
  const button = form.querySelector('[type="submit"]');
  const receipt = document.querySelector(".receipt");
  const error = form.querySelector(".submit-error");
  const fields = ["name","email","message"].map(key => form.elements.namedItem(key));
  for (const field of fields) {
    field.addEventListener("input", () => {
      field.setCustomValidity("");
      error.textContent = "";
    });
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (button.disabled) return;
    for (const field of fields) {
      if (!field.value.trim()) {
        field.setCustomValidity("Please fill in this field.");
        field.reportValidity();
        return;
      }
    }
    error.textContent = "";
    button.disabled = true;
    button.textContent = "Sending…";
    const payload = new URLSearchParams(new FormData(form));
    for (const field of fields) field.readOnly = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(form.action, {
        method: "POST", body: payload, headers: {Accept:"application/json"},
        signal: controller.signal, redirect: "error"
      });
      const data = await response.json();
      if (!response.ok || data.ok === false) {
        if (response.status === 404 || data.errors?.[0]?.code === "FORM_NOT_FOUND") {
          error.textContent = "The contact form is unavailable. Your message hasn’t been sent. You can still copy it from the form.";
          return;
        }
        error.textContent = data.errors?.[0]?.message || data.error || "Your message couldn’t be sent. Please try again.";
        return;
      }
      form.reset();
      form.hidden = true;
      receipt.hidden = false;
      receipt.focus({preventScroll:true});
    } catch {
      error.textContent = "I couldn’t confirm delivery. Your message is still here. Please try again.";
    } finally {
      clearTimeout(timeout);
      for (const field of fields) field.readOnly = false;
      button.disabled = false;
      button.textContent = "Send message";
    }
  });
  receipt.querySelector("button").addEventListener("click", () => {
    receipt.hidden = true;
    form.hidden = false;
    fields[0].focus();
  });
})();

(() => {
  "use strict";
  const gallery = document.getElementById("client-gallery");
  if (!gallery) return;
  const controls = document.querySelector(".gallery-controls");
  const buttons = controls.querySelectorAll("button");
  const storageKey = "ppm-client-layout";
  function setLayout(mode) {
    gallery.classList.toggle("as-list",mode === "list");
    for(const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.layout === mode));
  }
  const restore = () => {
    try { setLayout(sessionStorage.getItem(storageKey)==="list"?"list":"gallery"); }
    catch { setLayout("gallery"); }
  };
  restore();
  window.addEventListener("pageshow",event => { if (event.persisted) restore(); });
  for (const button of buttons) {
    button.addEventListener("click",() => {
      const mode = button.dataset.layout;
      if (button.getAttribute("aria-pressed") === "true") return;
      setLayout(mode);
      gallery.classList.add("changing");
      window.setTimeout(() => gallery.classList.remove("changing"), 350);
      try { sessionStorage.setItem(storageKey,mode); } catch { /* Storage may be disabled. */ }
    });
  }
  controls.hidden = false;
})();

// Content is visible by default. Each block gets one entrance, with no scroll
// listeners or hidden state to restore on a history traversal.
(() => {
  "use strict";
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  if (!motion.matches || !("IntersectionObserver" in window)) return;

  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const block = entry.target;
      entrances.unobserve(block);
      if (!block.matches(":focus-within, :target")) block.classList.add("entering");
    }
  });
  const blocks = document.querySelectorAll([
    ".marks", ".work-heading", ".project", ".client-intro", ".split > div",
    ".closing > div", ".results > div", ".case-copy section > *",
    ".client-copy section > :is(h2, div)", ".case-next"
  ].join(", "));
  for (const block of blocks) entrances.observe(block);

  // Finish a reveal immediately if someone tabs or taps into it.
  document.addEventListener("focusin", event => {
    event.target.closest(".entering")?.classList.remove("entering");
  });
  motion.addEventListener("change", () => {
    entrances.disconnect();
    for (const block of blocks) block.classList.remove("entering");
  }, { once: true });
})();
