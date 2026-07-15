const COUNT = 5;
const palette = document.getElementById("palette");
const generateBtn = document.getElementById("generateBtn");

let colors = Array(COUNT).fill(null);
let locked = Array(COUNT).fill(false);

function randomHslHex() {
  const h = Math.floor(Math.random() * 360);
  const s = 55 + Math.random() * 35;
  const l = 40 + Math.random() * 35;
  return hslToHex(h, s, l);
}

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function contrastColor(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 150 ? "#18181b" : "#fafafa";
}

function generate() {
  colors = colors.map((c, i) => (locked[i] && c ? c : randomHslHex()));
  render();
}

function render() {
  palette.innerHTML = "";
  colors.forEach((hex, i) => {
    const textColor = contrastColor(hex);
    const swatch = document.createElement("div");
    swatch.className = "swatch" + (locked[i] ? " locked" : "");
    swatch.style.background = hex;
    swatch.style.color = textColor;

    const controls = document.createElement("div");
    controls.className = "swatch-controls";
    const lockBtn = document.createElement("button");
    lockBtn.className = "lock-btn";
    lockBtn.textContent = locked[i] ? "🔒" : "🔓";
    lockBtn.title = "Farbe sperren/entsperren";
    lockBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      locked[i] = !locked[i];
      render();
    });
    controls.appendChild(lockBtn);

    const copiedTag = document.createElement("span");
    copiedTag.className = "copied-tag";
    copiedTag.textContent = "Kopiert!";

    const label = document.createElement("span");
    label.className = "hex-label";
    label.textContent = hex.toUpperCase();

    swatch.addEventListener("click", () => copyHex(hex, copiedTag));

    swatch.append(controls, copiedTag, label);
    palette.appendChild(swatch);
  });
}

async function copyHex(hex, tagEl) {
  try {
    await navigator.clipboard.writeText(hex.toUpperCase());
  } catch (err) {
    // Zwischenablage nicht verfügbar — Hex-Code bleibt trotzdem sichtbar zum Abschreiben.
  }
  tagEl.classList.add("show");
  setTimeout(() => tagEl.classList.remove("show"), 1000);
}

generateBtn.addEventListener("click", generate);
document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    generate();
  }
});

generate();
