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
const radar = document.querySelector("#pressure-radar");
const radarContext = radar.getContext("2d");
const sampleScore = document.querySelector("#pressure-score");
const pressureScores = pressureTabs.map((tab) => Number(tab.dataset.example));
const maxPressureScore = 3;
let activePoint = 0;

function drawPressureChart() {
  const { width, height } = radar.getBoundingClientRect();
  if (!width || !height || !radarContext) return;
  const pixelRatio = window.devicePixelRatio || 1;
  radar.width = Math.round(width * pixelRatio);
  radar.height = Math.round(height * pixelRatio);
  radarContext.scale(pixelRatio, pixelRatio);

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width * 0.265, height * 0.315);
  const theme = getComputedStyle(radar);
  const chartGrid = theme.getPropertyValue("--chart-grid").trim();
  const chartStroke = theme.getPropertyValue("--chart-stroke").trim();
  const chartFill = theme.getPropertyValue("--chart-fill").trim();
  const surface = theme.getPropertyValue("--soft").trim();
  const chartText = theme.getPropertyValue("--ink").trim();

  function point(index, score) {
    const angle = index * (2 * Math.PI / pressureTabs.length) - Math.PI / 2;
    const length = radius * score / maxPressureScore;
    return [centerX + Math.cos(angle) * length, centerY + Math.sin(angle) * length];
  }

  function trace(scores) {
    radarContext.beginPath();
    radarContext.moveTo(...point(0, scores[0]));
    for (let index = 1; index < scores.length; index++) {
      radarContext.lineTo(...point(index, scores[index]));
    }
    radarContext.closePath();
  }

  radarContext.strokeStyle = chartGrid;
  for (let level = 1; level <= maxPressureScore; level++) {
    trace(pressureScores.map(() => level));
    radarContext.stroke();
  }
  pressureTabs.forEach((_, index) => {
    radarContext.beginPath();
    radarContext.moveTo(centerX, centerY);
    radarContext.lineTo(...point(index, maxPressureScore));
    radarContext.stroke();
  });

  trace(pressureScores);
  radarContext.fillStyle = chartFill;
  radarContext.fill();
  radarContext.strokeStyle = chartStroke;
  radarContext.lineWidth = 2;
  radarContext.stroke();
  pressureScores.forEach((score, index) => {
    radarContext.beginPath();
    radarContext.arc(...point(index, score), index === activePoint ? 6 : 3.5, 0, 2 * Math.PI);
    radarContext.fillStyle = index === activePoint ? chartStroke : surface;
    radarContext.fill();
    radarContext.stroke();
  });

  radarContext.font = "600 11px sans-serif";
  radarContext.textBaseline = "middle";
  radarContext.fillStyle = chartText;
  radarContext.strokeStyle = surface;
  radarContext.lineWidth = 3;
  for (let level = 0; level <= maxPressureScore; level++) {
    const [x, y] = point(0, level);
    radarContext.strokeText(String(level), x + 10, y);
    radarContext.fillText(String(level), x + 10, y);
  }
}

function selectPressureTab(selected) {
  for (const tab of pressureTabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
  activePoint = pressureTabs.indexOf(selected);
  sampleScore.textContent = `${pressureScores[activePoint]} / ${maxPressureScore}`;
  drawPressureChart();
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

drawPressureChart();
if ("ResizeObserver" in window) {
  new ResizeObserver(drawPressureChart).observe(radar);
}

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
