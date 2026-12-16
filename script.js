const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const form = document.querySelector("[data-v2-form]");
const scrollTopButton = document.querySelector("[data-scroll-top]");
const languageLink = nav.querySelector(".v2-lang-link");
const sectionLinks = [...nav.querySelectorAll('a[href^="#"]:not([aria-current="page"])')]
  .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter(item => item.section);

const mobileView = window.matchMedia("(max-width: 960px)");
const homePage = document.querySelector(".v2-home");
const portrait = nav.querySelector('a[href="#top"][aria-current="page"]');
const parentSection = document.body.classList.contains("v2-reference-body") ? "work"
  : portrait ? "story" : document.querySelector(".v2-hero") ? "services" : null;

function createBottomNav() {
  const english = document.documentElement.lang === "en";
  // The logo also resolves to the correct index.html in the offline preview.
  const home = header.querySelector(".v2-logo").getAttribute("href").split("#")[0];
  const contact = nav.querySelector(".v2-contact-pill").getAttribute("href");
  const items = [
    ["top", english ? "Home" : "Accueil", "M3 10 12 2.8 21 10v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"],
    ["services", english ? "Offer" : "Offre", "M12 2 2 7.5 12 13l10-5.5ZM2 12l10 5.5L22 12M2 16.5 12 22l10-5.5"],
    ["work", english ? "Projects" : "Projets", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
    ["story", "Lucie", "M16.2 7.2a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 0 1 8.4 0ZM4 21a8 7 0 0 1 16 0"],
    ["contact", "Contact", "M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM2.5 6 12 13l9.5-7"]
  ];
  const bar = document.createElement("nav");
  bar.className = "v2-bottom-nav";
  bar.setAttribute("aria-label", english ? "Quick links" : "Accès rapides");
  for (const [section, label, icon] of items) {
    const link = document.createElement("a");
    link.dataset.section = section;
    link.href = section === "contact" ? contact : section === "story" && portrait ? "#top" : home + "#" + section;
    link.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22"><path d="${icon}"/></svg>`;
    link.append(label);
    bar.append(link);
  }
  document.querySelector("main").after(bar);
  return bar;
}

const bottomNav = createBottomNav();

function syncHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 24);
  scrollTopButton?.classList.toggle("is-visible", window.scrollY > 520);

  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const marker = header.offsetHeight + Math.min(140, window.innerHeight * 0.25);
  let selected = homePage ? null : parentSection;
  let translatedSection = "";
  for (const { link, section } of sectionLinks) {
    // #top is the entire main element. Highlight Home only over the cover.
    const block = section.id === "top" ? section.firstElementChild : section;
    const rect = block.getBoundingClientRect();
    const current = atBottom ? section.id === "contact" : rect.top <= marker && rect.bottom > marker;
    if (current && !atBottom && section.id !== "top") {
      translatedSection = "#" + (section.dataset.translatedId || section.id);
    }
    if (current && (homePage || section.id === "contact")) selected = section.id;
    if (current !== link.hasAttribute("aria-current")) {
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  if (languageLink.hash !== translatedSection) languageLink.hash = translatedSection;
  if (mobileView.matches) {
    for (const link of bottomNav.children) {
      const current = link.dataset.section === selected;
      if (current === link.hasAttribute("aria-current")) continue;
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
}

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });
window.addEventListener("resize", syncHeader);
scrollTopButton?.addEventListener("click", () => {
  header.querySelector(".v2-logo").focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
});

const slides = document.querySelector(".v2-slides");
const frames = [...document.querySelectorAll(".v2-hero-frame")];
if (slides && frames.length > 1) {
  let index = 0;
  slides.hidden = false;
  function showFrame(direction) {
    index = (index + direction + frames.length) % frames.length;
    const frame = frames[index];
    frames.forEach(image => image.classList.toggle("is-active", image === frame));
    slides.querySelector(".v2-slide-title").textContent = frame.dataset.caption;
    slides.querySelector(".v2-slide-count span").textContent = String(index + 1).padStart(2, "0");
  }
  slides.querySelector("[data-hero-prev]").addEventListener("click", () => showFrame(-1));
  slides.querySelector("[data-hero-next]").addEventListener("click", () => showFrame(1));
}

const viewer = document.querySelector(".v2-viewer");
if (viewer?.showModal) {
  const photo = new Image();
  photo.alt = "";
  document.querySelectorAll("[data-photo]").forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.src = link.href;
      viewer.querySelector("figure").prepend(photo);
      viewer.querySelector("figcaption").textContent = link.querySelector("img").alt;
      viewer.showModal();
    });
  });
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
}

const track = document.querySelector("[data-carousel-track]");
if (track) {
  const viewport = track.parentElement;
  function moveGallery(direction) {
    const limit = viewport.scrollWidth - viewport.clientWidth;
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    const left = viewport.scrollLeft;
    if (direction === -1 && left <= 1) viewport.scrollTo({ left: limit });
    else if (direction === 1 && left >= limit - 1) viewport.scrollTo({ left: 0 });
    else viewport.scrollBy({ left: step * direction });
  }
  document.querySelector("[data-carousel-prev]").addEventListener("click", () => moveGallery(-1));
  document.querySelector("[data-carousel-next]").addEventListener("click", () => moveGallery(1));
}

form?.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const isEnglish = document.documentElement.lang === "en";
  const subject = data.get("subject") || (isEnglish ? "Project enquiry" : "Demande de projet");
  const body = [
    `${isEnglish ? "First name" : "Prénom"}: ${data.get("firstName")}`,
    `${isEnglish ? "Company" : "Société"}: ${data.get("company")}`,
    `Email: ${data.get("email")}`,
    "",
    data.get("message")
  ].join("\r\n");
  form.querySelector("[data-v2-status]").textContent = isEnglish
    ? "Send the message from your email app. If it doesn’t open, write to lucie@madame-l.studio."
    : "Envoyez le message depuis votre messagerie. Si elle ne s’ouvre pas, écrivez à lucie@madame-l.studio.";
  window.location.href = `${form.action}?subject=Studio%20Madame-L%20-%20${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
