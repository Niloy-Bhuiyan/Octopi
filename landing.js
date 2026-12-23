const home = document.querySelector("#home-view");
const offerWindow = document.querySelector(".offer-window");
const heroButton = home.querySelector(".hero-button");
const mobileCheckout = home.querySelector(".mobile-checkout");
const mobileViewport = matchMedia("(max-width: 767px)");

function updateMobileCheckout() {
  const show = mobileViewport.matches && !home.hidden && heroButton.getBoundingClientRect().bottom <= 0;
  mobileCheckout.hidden = !show;
}

const cursorRing = document.querySelector("#cursor-ring");
const pointerEffects = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");

function hideCursorRing() {
  cursorRing.hidden = true;
}

document.addEventListener("pointermove", (event) => {
  const button = event.target.closest(".button.primary");
  if (!pointerEffects.matches || event.pointerType !== "mouse" || !button || button.matches(":disabled")) {
    hideCursorRing();
    return;
  }
  cursorRing.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
  cursorRing.hidden = false;
}, { passive: true });
document.documentElement.addEventListener("pointerleave", hideCursorRing);
window.addEventListener("scroll", hideCursorRing, { passive: true });

document.addEventListener("click", hideCursorRing);
window.addEventListener("scroll", updateMobileCheckout, { passive: true });
window.addEventListener("resize", updateMobileCheckout);
updateMobileCheckout();

const cutoff = Date.parse(offerWindow.dataset.deadline);
const clock = offerWindow.querySelectorAll(".offer-clock b");
const countdownLabel = document.querySelector("#offer-clock-label");
let clockTimer;

function updateCountdown() {
  const remaining = Math.max(0, Math.ceil((cutoff - Date.now()) / 1000));
  const values = [
    Math.floor(remaining / 86400),
    Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ].map((value) => String(value).padStart(2, "0"));
  clock.forEach((unit, index) => {
    unit.textContent = values[index];
  });
  if (remaining === 0) {
    clearInterval(clockTimer);
    countdownLabel.textContent = "Preview countdown ended";
  }
}

if (Number.isFinite(cutoff)) {
  clockTimer = setInterval(updateCountdown, 1000);
  updateCountdown();
}

const pressureTabs = [...home.querySelectorAll(".pressure-options [role=tab]")];
const sampleScore = document.querySelector("#pressure-score");
const pressureScores = pressureTabs.map((tab) => Number(tab.dataset.example));
const maxPressureScore = 3;
function selectPressureTab(selected) {
  for (const tab of pressureTabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
  sampleScore.textContent = `${selected.dataset.example} / ${maxPressureScore}`;
}

pressureTabs.forEach((tab, index) => {
  tab.setAttribute("aria-label", `${tab.textContent}, example score ${pressureScores[index]} out of ${maxPressureScore}`);
  tab.addEventListener("click", () => selectPressureTab(tab));
  tab.addEventListener("keydown", (event) => {
    const lastIndex = pressureTabs.length - 1;
    const destinations = {
      ArrowDown: index === lastIndex ? 0 : index + 1,
      ArrowRight: index === lastIndex ? 0 : index + 1,
      ArrowUp: index === 0 ? lastIndex : index - 1,
      ArrowLeft: index === 0 ? lastIndex : index - 1,
      Home: 0,
      End: lastIndex,
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = pressureTabs[destinations[event.key]];
    selectPressureTab(next);
    next.focus();
  });
});

if (typeof IntersectionObserver === "function") {
  const revealThreshold = 0.3;
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= revealThreshold) {
        entry.target.classList.add("is-visible");
      } else if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) {
        entry.target.classList.remove("is-visible");
      }
    }
  }, { threshold: [0, revealThreshold] });

  document.documentElement.classList.add("reveal-ready");
  home.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));
}
