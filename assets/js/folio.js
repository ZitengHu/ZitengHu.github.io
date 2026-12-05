(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector(".folio-theme");
  const darkPreference = window.matchMedia("(prefers-color-scheme: dark)");
  function setTheme(dark) {
    root.dataset.theme = dark ? "dark" : "light";
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.querySelector("i").className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
  setTheme(root.dataset.theme === "dark");
  themeButton.hidden = false;
  themeButton.addEventListener("click", () => {
    const dark = root.dataset.theme !== "dark";
    setTheme(dark);
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  });
  darkPreference.addEventListener("change", event => {
    let saved;
    try { saved = localStorage.getItem("theme"); } catch {}
    if (saved !== "dark" && saved !== "light") setTheme(event.matches);
  });

  const nav = document.querySelector(".folio-nav");
  const rail = document.querySelector(".folio-rail");
  const mobile = window.matchMedia("(max-width: 48rem)");
  const language = document.querySelector(".folio-lang");
  const alternate = new URL(language.href);
  const sections = [...nav.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, element: document.getElementById(link.hash.slice(1)) }))
    .filter(entry => entry.element);
  let current;
  let scheduled = false;

  function update() {
    scheduled = false;
    if (!sections.length) return;
    const edge = (mobile.matches ? rail.getBoundingClientRect().height : 0) + 42;
    let active = sections[0];
    for (const entry of sections) {
      if (entry.element.getBoundingClientRect().top <= edge) active = entry;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3) {
      active = sections[sections.length - 1];
    }
    if (active !== current) {
      for (const { link } of sections) link.removeAttribute("aria-current");
      active.link.setAttribute("aria-current", "location");
      current = active;
      if (nav.scrollWidth > nav.clientWidth) {
        const bounds = nav.getBoundingClientRect();
        const target = active.link.getBoundingClientRect();
        if (target.left < bounds.left) nav.scrollLeft += target.left - bounds.left - 5;
        else if (target.right > bounds.right) nav.scrollLeft += target.right - bounds.right + 5;
      }
    }
    const requested = document.getElementById(location.hash.slice(1));
    const visible = requested && requested.getBoundingClientRect().top < window.innerHeight &&
      requested.getBoundingClientRect().bottom >= edge - 45;
    alternate.hash = visible && requested.id !== "top" ? requested.id : active.element.id === "about" ? "" : active.element.id;
    language.href = alternate.href;
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("hashchange", schedule);
  window.addEventListener("load", schedule);
  update();
})();
