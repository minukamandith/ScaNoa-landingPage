/* ==========================================================================
   ScaNoa landing page script

   Everything the page does after it loads:
     1. Footer year
     2. Loading screen
     3. Navigation bar
     4. Scroll animations
     5. Size demo
     6. YouTube video
     7. Contact pop-up
     8. Contact form

   The <script> tag uses "defer", so this file only runs once the HTML has
   been read and every element below already exists.
   ========================================================================== */

"use strict";


/* 1. Footer year
   Keeps the © year up to date without anyone editing the HTML each January. */
document.getElementById("year").textContent = new Date().getFullYear();


/* 2. Loading screen
   The logo screen stays up until two things are true: the page has finished
   loading, and at least 2 seconds have passed so the logo animation can play.
   Visitors who turn off animations in their settings only wait 0.6 seconds. */
const intro = document.querySelector(".intro");
const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const MIN_LOADING_TIME = prefersLessMotion ? 600 : 2000;
const pageOpenedAt = performance.now();
let introFinished = false;

function hideLoadingScreen() {
  if (introFinished) return; // could be called twice (normal path + 6s safety timer)
  introFinished = true;

  intro.classList.add("is-out"); // CSS fades it out
  document.body.classList.remove("is-loading"); // page can scroll again
  revealHero(); // start the hero animation now that it can be seen
  setTimeout(() => intro.remove(), 800); // remove it once the fade is over
}

function whenPageLoaded() {
  const timeSoFar = performance.now() - pageOpenedAt;
  const timeLeft = Math.max(0, MIN_LOADING_TIME - timeSoFar);
  setTimeout(hideLoadingScreen, timeLeft);
}

document.body.classList.add("is-loading");

if (document.readyState === "complete") {
  whenPageLoaded();
} else {
  window.addEventListener("load", whenPageLoaded, { once: true });
}

// Safety net: never keep anyone waiting more than 6 seconds,
// even if a slow image is still loading.
setTimeout(hideLoadingScreen, 6000);


/* 3. Navigation bar */
const nav = document.querySelector(".nav");
const menuButton = document.querySelector(".nav__toggle");
const mobileMenu = document.getElementById("mobile-menu");

// Show a thin line under the nav once the page has been scrolled
function updateNavBorder() {
  nav.classList.toggle("is-scrolled", window.scrollY > 8);
}

updateNavBorder();
window.addEventListener("scroll", updateNavBorder, { passive: true });

// Mobile menu: aria-expanded and aria-label tell screen readers
// whether the menu is open, and the CSS uses them to draw the X icon.
function setMenuOpen(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileMenu.classList.toggle("is-open", open);
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

// Tapping any link in the mobile menu closes it
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

// Highlight the nav link of the section currently in the middle of the screen.
// IntersectionObserver tells us when an element enters or leaves an area of
// the screen; the rootMargin shrinks that area to a thin band across the middle.
const navLinks = document.querySelectorAll(".nav__links a");

const sectionWatcher = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === "#" + entry.target.id;
        link.classList.toggle("is-active", isCurrent);
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

navLinks.forEach((link) => {
  const section = document.querySelector(link.getAttribute("href"));
  if (section) sectionWatcher.observe(section);
});


/* 4. Scroll animations
   Elements with class="reveal" fade up the first time they scroll into view.
   The CSS does the animation; this code only adds the "is-in" class. */
const revealWatcher = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealWatcher.unobserve(entry.target); // only animate once
      }
    });
  },
  { threshold: 0.12 } // start when 12% of the element is visible
);

const revealItems = document.querySelectorAll(".reveal");

revealItems.forEach((item, index) => {
  // A small delay between neighbours, so items in a row appear one by one
  item.style.transitionDelay = (index % 4) * 90 + "ms";

  // Hero items wait for the loading screen (see revealHero below)
  if (!item.closest(".hero")) revealWatcher.observe(item);
});

// Called by the loading screen when it fades away
function revealHero() {
  document.querySelectorAll(".hero .reveal").forEach((item) => revealWatcher.observe(item));
}

// The AI / RFID / 0 stats under the hero appear as soon as the visitor starts scrolling
const heroStats = document.querySelector("[data-scroll-reveal]");

function showHeroStats() {
  if (window.scrollY < 24) return;
  heroStats.classList.add("is-in");
  window.removeEventListener("scroll", showHeroStats);
}

window.addEventListener("scroll", showHeroStats, { passive: true });
showHeroStats(); // in case the page was opened already scrolled down


/* 5. Size demo
   A simplified version of what the ScaNoa mirror does in store: compare the
   shopper's body with the garment's real measurements, area by area.

   "Ease" is the extra room a garment has: garment size minus body size.
   Each garment has a comfortable ease range per area (min, max) in cm.
   Below the range it's too tight, above it it's too loose.
   All sizes here are sample data. */
const GARMENTS = {
  shirt: {
    name: "Linen shirt",
    sizes: {
      S: { chest: 100, waist: 94, shoulder: 43 },
      M: { chest: 106, waist: 100, shoulder: 45 },
      L: { chest: 112, waist: 106, shoulder: 47 },
      XL: { chest: 118, waist: 112, shoulder: 49 },
    },
    goodEase: { chest: [4, 14], waist: [4, 18], shoulder: [-1, 2.5] },
  },
  tee: {
    name: "Slim T-shirt",
    sizes: {
      S: { chest: 92, waist: 86, shoulder: 42 },
      M: { chest: 98, waist: 92, shoulder: 44 },
      L: { chest: 104, waist: 98, shoulder: 46 },
      XL: { chest: 110, waist: 104, shoulder: 48 },
    },
    goodEase: { chest: [0, 8], waist: [0, 12], shoulder: [-1.5, 2] },
  },
};

const AREAS = [
  { key: "chest", label: "Chest" },
  { key: "waist", label: "Waist" },
  { key: "shoulder", label: "Shoulder" },
];

const FIT_LABELS = { good: "Good fit", tight: "Runs tight", loose: "Runs loose" };

// What the visitor has chosen. It starts as a Linen shirt in size M.
const choice = { garment: "shirt", size: "M" };

// The page elements the demo reads from and writes to
const sliders = {
  chest: document.getElementById("chest"),
  waist: document.getElementById("waist"),
  shoulder: document.getElementById("shoulder"),
};
const garmentButtons = document.getElementById("garmentSeg");
const sizeButtons = document.getElementById("sizeSeg");
const selectedText = document.getElementById("selItem");
const overallPill = document.getElementById("overall");
const areaList = document.getElementById("zones");
const advice = document.getElementById("reco");

// Read the three sliders as numbers
function getBody() {
  return {
    chest: Number(sliders.chest.value),
    waist: Number(sliders.waist.value),
    shoulder: Number(sliders.shoulder.value),
  };
}

// Check one garment size against the body, area by area
function checkFit(garmentKey, size, body) {
  const garment = GARMENTS[garmentKey];

  return AREAS.map((area) => {
    const ease = garment.sizes[size][area.key] - body[area.key];
    const [min, max] = garment.goodEase[area.key];

    let fit = "good";
    if (ease < min) fit = "tight";
    if (ease > max) fit = "loose";

    // Where to put the white dot on the bar (as a %). The green part of the bar
    // runs from 28% to 72%, so "min" lands at 28% and "max" lands at 72%.
    // Kept between 3% and 97% so the dot never falls off the ends.
    const position = 28 + ((ease - min) / (max - min)) * 44;
    const dotPosition = Math.min(97, Math.max(3, position));

    return { label: area.label, ease, fit, dotPosition };
  });
}

// One word for the whole garment: any tight area makes it "tight",
// otherwise any loose area makes it "loose", otherwise it's "good"
function overallFit(results) {
  if (results.some((r) => r.fit === "tight")) return "tight";
  if (results.some((r) => r.fit === "loose")) return "loose";
  return "good";
}

// Try every size and pick the one with the fewest problems.
// A tight area counts 3 points and a loose one 1, because tight is worse
// (you can wear something a bit loose, but not something you can't fit into).
function findBestSize(garmentKey, body) {
  let best = null;

  Object.keys(GARMENTS[garmentKey].sizes).forEach((size) => {
    const score = checkFit(garmentKey, size, body).reduce((total, r) => {
      if (r.fit === "tight") return total + 3;
      if (r.fit === "loose") return total + 1;
      return total;
    }, 0);

    if (best === null || score < best.score) best = { size, score };
  });

  return best;
}

// Create the S / M / L / XL buttons for the chosen garment
function drawSizeButtons() {
  sizeButtons.innerHTML = "";

  Object.keys(GARMENTS[choice.garment].sizes).forEach((size) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = size;
    button.dataset.size = size;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", String(size === choice.size));
    sizeButtons.appendChild(button);
  });
}

// Work everything out again and update the result panel.
// Runs every time a slider moves or a button is pressed.
function updateDemo() {
  const body = getBody();

  // Show each slider's number, and fill its track up to the thumb (--p in the CSS)
  Object.entries(sliders).forEach(([key, slider]) => {
    document.getElementById(key + "Out").textContent = slider.value;
    const percent = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.setProperty("--p", percent + "%");
  });

  const results = checkFit(choice.garment, choice.size, body);
  const overall = overallFit(results);

  selectedText.textContent = GARMENTS[choice.garment].name + " · " + choice.size;
  overallPill.className = "pill pill--" + overall;
  overallPill.textContent = FIT_LABELS[overall];

  // One row per area: the label, the extra room in cm, a pill and the bar
  areaList.innerHTML = results
    .map((r) => `
      <li>
        <div class="zone__row"><b>${r.label}</b>
          <span><span class="zone__ease">${r.ease > 0 ? "+" : ""}${r.ease} cm</span>
          &nbsp;<span class="pill pill--${r.fit}">${FIT_LABELS[r.fit]}</span></span>
        </div>
        <div class="bar"><span class="bar__dot" style="left:${r.dotPosition}%"></span></div>
      </li>`)
    .join("");

  // The advice line at the bottom
  const best = findBestSize(choice.garment, body);
  const size = choice.size;

  if (overall === "good") {
    advice.innerHTML = `<b>Size ${size} looks right.</b> Comfortable room across chest, waist and shoulders — skip the extra sizes and the queue.`;
  } else if (best.size !== size && best.score === 0) {
    const problem = overall === "tight" ? "is likely to feel tight" : "will probably look loose";
    advice.innerHTML = `<b>Try size ${best.size} instead.</b> Size ${size} ${problem}; ${best.size} fits well in every area.`;
  } else if (best.size !== size) {
    advice.innerHTML = `<b>Closest match: size ${best.size}.</b> No size is perfect for these measurements in this cut — you might prefer a different style.`;
  } else {
    advice.innerHTML = `<b>${size} is the closest size</b>, but this cut isn't ideal for these measurements — you might prefer a different style.`;
  }
}

// Mark the clicked button as selected and un-select the others in its group
function selectButton(group, clicked) {
  group.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-checked", String(button === clicked));
  });
}

// One listener on each group handles all its buttons ("event delegation"),
// which also works for the size buttons that are re-created later
garmentButtons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  choice.garment = button.dataset.garment;
  selectButton(garmentButtons, button);
  drawSizeButtons();
  updateDemo();
});

sizeButtons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  choice.size = button.dataset.size;
  selectButton(sizeButtons, button);
  updateDemo();
});

Object.values(sliders).forEach((slider) => slider.addEventListener("input", updateDemo));

drawSizeButtons();
updateDemo();


/* 6. YouTube video
   Loading YouTube's player is slow, so at first we only show a picture with a
   play button. The real player is added when someone clicks play.
   youtube-nocookie.com is YouTube's privacy-friendly version. */
const videoBox = document.querySelector(".video");
const videoId = videoBox.dataset.youtubeId.trim();

if (videoId) {
  const playButton = videoBox.querySelector(".video__poster");
  const poster = playButton.querySelector("img");

  // Use the video's own thumbnail. Older videos may not have the
  // high-resolution one, so fall back to the medium-sized one.
  poster.src = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;
  poster.onerror = () => {
    poster.onerror = null;
    poster.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  };

  playButton.addEventListener("click", () => {
    const player = document.createElement("iframe");
    player.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
    player.title = "ScaNoa video";
    player.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    player.allowFullscreen = true;
    videoBox.replaceChildren(player);
  });
}


/* 7. Contact pop-up
   Every link that points to "#contact" opens the pop-up instead of jumping
   down the page. It closes with the X button, the Esc key, or a click on
   the dark area outside the box. */
const contactPopup = document.getElementById("contact");
const contactBox = contactPopup.querySelector(".modal__panel");
let focusBeforePopup = null;

function openContact() {
  if (!contactPopup.hidden) return;
  focusBeforePopup = document.activeElement; // remember where the visitor was
  contactPopup.hidden = false;
  document.body.classList.add("modal-open"); // stop the page behind from scrolling

  // Put the cursor in the first field, ready to type
  setTimeout(() => contactBox.querySelector("input").focus({ preventScroll: true }), 60);
}

function closeContact() {
  if (contactPopup.hidden) return;
  contactPopup.hidden = true;
  document.body.classList.remove("modal-open");

  // If the pop-up was opened from a shared link (…/#contact), tidy the address bar
  if (location.hash === "#contact") {
    history.replaceState(null, "", location.pathname + location.search);
  }

  // Send keyboard focus back to the button that opened the pop-up
  if (focusBeforePopup) focusBeforePopup.focus({ preventScroll: true });
}

// One click listener for the whole page: open on any #contact link,
// close on anything marked data-close-contact (the X and the dark backdrop)
document.addEventListener("click", (event) => {
  if (event.target.closest('a[href="#contact"]')) {
    event.preventDefault(); // stop the browser jumping to #contact
    openContact();
  } else if (event.target.closest("[data-close-contact]")) {
    closeContact();
  }
});

document.addEventListener("keydown", (event) => {
  if (contactPopup.hidden) return;

  if (event.key === "Escape") {
    closeContact();
    return;
  }

  // Keep Tab inside the pop-up: from the last field jump back to the first,
  // and Shift+Tab from the first jumps to the last
  if (event.key === "Tab") {
    const focusable = contactBox.querySelectorAll("button, a[href], input, textarea");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

// Someone opened a link ending in #contact: show the pop-up straight away
if (location.hash === "#contact") {
  window.addEventListener("load", openContact, { once: true });
}


/* 8. Contact form
   Checks the name and email are filled in, then saves the message in our
   Google Sheet.

   data-endpoint on the form holds the web address of our Google Apps Script
   (the code is in google-sheet/Code.gs). We send the form to that address, the
   script adds it to the sheet as a new row, and replies {"result":"success"}. */
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const sendButton = contactForm.querySelector('button[type="submit"]');

const FALLBACK_MESSAGE = "Sorry, your message couldn't be sent. Please try again, or call us on +94 78 814 4114.";

function showStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = "form__status " + type; // "ok" = green, "err" = red, "" = grey
}

// Returns true if every required field is filled in correctly,
// and outlines any wrong field in red
function formIsValid() {
  let allGood = true;

  contactForm.querySelectorAll("[required]").forEach((field) => {
    const value = field.value.trim();
    const looksLikeEmail = /^\S+@\S+\.\S+$/.test(value); // something@something.something
    const wrong = value === "" || (field.type === "email" && !looksLikeEmail);

    field.classList.toggle("is-invalid", wrong);
    if (wrong) allGood = false;
  });

  return allGood;
}

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // we send it ourselves, so the page doesn't reload

  if (!formIsValid()) {
    showStatus("Please add your name and a valid email.", "err");
    return;
  }

  const sheetAddress = contactForm.dataset.endpoint;
  if (!sheetAddress) {
    showStatus(FALLBACK_MESSAGE, "err"); // the Google Sheet address hasn't been added yet
    return;
  }

  sendButton.disabled = true; // stops the message being sent twice while we wait
  showStatus("Sending…", "");

  try {
    const response = await fetch(sheetAddress, {
      method: "POST",
      body: new FormData(contactForm), // all the fields, named after their name="" attributes
    });
    const answer = await response.json();

    if (answer.result !== "success") throw new Error(answer.message);

    contactForm.reset();
    showStatus("Thanks! We'll be in touch soon.", "ok");
  } catch (error) {
    showStatus(FALLBACK_MESSAGE, "err");
  } finally {
    sendButton.disabled = false;
  }
});
