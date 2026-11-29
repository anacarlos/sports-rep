// Generates the placeholder product and event images in public/images.
// Replace any file with a real photo (e.g. aurelia-runner.jpg) and update `image` in lib/catalog.ts.
// Run: node scripts/generate-images.mjs
import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
const INK = "#2E1065";

// Line-art motifs drawn on a 400×400 canvas, centred.
const motifs = {
  sneaker: `<path d="M70 250 C70 205 105 190 140 188 L175 150 C185 140 200 142 205 155 L215 180 C250 195 300 200 330 215 C350 225 350 255 335 262 L80 262 C72 262 70 256 70 250 Z"/>
    <path d="M72 262 L338 262" stroke-width="10"/><path d="M180 175 L200 200 M195 168 L218 192 M210 162 L232 187"/>`,
  court: `<path d="M80 240 C80 215 110 205 150 203 L185 175 C200 165 222 170 230 185 C270 200 310 205 325 222 C335 232 332 255 320 258 L90 258 C82 258 80 250 80 240 Z"/>
    <path d="M82 258 L322 258" stroke-width="12"/><circle cx="270" cy="228" r="6"/>`,
  boot: `<path d="M120 110 L215 110 L222 200 C260 205 310 215 325 238 C332 250 330 268 318 270 L105 270 C98 270 96 262 98 255 L120 110 Z"/>
    <path d="M100 270 L320 270" stroke-width="12"/><path d="M95 285 L325 285" stroke-dasharray="14 10"/><path d="M140 140 L200 140 M138 165 L205 165"/>`,
  jacket: `<path d="M150 95 L200 115 L250 95 L310 125 L335 230 L300 240 L292 175 L290 310 L110 310 L108 175 L100 240 L65 230 L90 125 Z"/>
    <path d="M200 115 L200 310"/><path d="M150 95 C160 120 180 125 200 115 C220 125 240 120 250 95"/><path d="M90 125 L108 175 M310 125 L292 175"/>`,
  tee: `<path d="M150 100 C165 120 235 120 250 100 L320 130 L300 185 L270 172 L270 310 L130 310 L130 172 L100 185 L80 130 Z"/>
    <path d="M150 100 C165 135 235 135 250 100"/>`,
  legging: `<path d="M140 90 L260 90 L265 120 L248 320 L212 320 L202 160 L198 160 L188 320 L152 320 L135 120 Z"/>
    <path d="M137 115 L263 115"/><path d="M232 130 L244 130 L244 152 L232 152 Z"/>`,
  duffel: `<rect x="80" y="170" width="240" height="120" rx="45"/>
    <path d="M150 170 C150 120 250 120 250 170"/><path d="M80 225 L320 225"/><rect x="180" y="195" width="40" height="18" rx="4"/>`,
  cap: `<path d="M110 235 C110 160 160 125 210 125 C265 125 300 165 300 235 Z"/>
    <path d="M300 235 C330 238 355 248 355 258 C330 262 270 260 230 250"/><path d="M110 235 L300 235"/><circle cx="205" cy="122" r="7"/>
    <path d="M205 130 C190 160 185 200 188 235 M205 130 C225 160 235 200 235 235"/>`,
  watch: `<rect x="160" y="70" width="80" height="70" rx="12"/><rect x="160" y="260" width="80" height="70" rx="12"/>
    <circle cx="200" cy="200" r="72"/><circle cx="200" cy="200" r="56"/><path d="M200 160 L200 200 L230 215"/><path d="M272 190 L288 190 L288 210 L272 210"/>`,
  bottle: `<rect x="160" y="80" width="80" height="34" rx="10"/><path d="M168 114 L232 114 L250 150 L250 315 C250 325 242 330 232 330 L168 330 C158 330 150 325 150 315 L150 150 Z"/>
    <path d="M150 190 L250 190 M150 270 L250 270"/>`,
  racket: `<ellipse cx="200" cy="155" rx="80" ry="100"/><path d="M200 255 L200 340" stroke-width="16"/>
    <path d="M160 70 L160 240 M200 55 L200 255 M240 70 L240 240 M125 115 L275 115 M120 155 L280 155 M125 195 L275 195" stroke-width="2"/>`,
  ball: `<circle cx="200" cy="200" r="115"/><path d="M200 145 L245 178 L228 232 L172 232 L155 178 Z"/>
    <path d="M200 145 L200 85 M245 178 L305 160 M228 232 L262 290 M172 232 L138 290 M155 178 L95 160"/>`,
};

const eventScenes = {
  coast: `<circle cx="1180" cy="260" r="110"/><path d="M0 560 C200 520 400 600 600 560 C800 520 1000 600 1200 560 C1350 530 1500 580 1600 560"/>
    <path d="M0 640 C200 600 400 680 600 640 C800 600 1000 680 1200 640 C1350 610 1500 660 1600 640"/><path d="M0 760 L1600 700" stroke-width="6"/>`,
  mountain: `<path d="M0 720 L380 300 L560 470 L820 180 L1120 560 L1280 420 L1600 720"/><path d="M760 250 L820 180 L880 250 L845 235 L820 260 L795 235 Z"/>
    <path d="M300 800 C500 700 700 760 900 690 C1100 620 1250 680 1400 640" stroke-dasharray="20 16"/>`,
  courtTop: `<rect x="300" y="160" width="1000" height="580"/><path d="M300 450 L1300 450" stroke-width="6"/><path d="M800 160 L800 740"/>
    <path d="M300 230 L1300 230 M300 670 L1300 670 M550 230 L550 670 M1050 230 L1050 670"/>`,
  lake: `<path d="M0 420 L320 260 L520 360 L760 220 L1000 380 L1250 250 L1600 420"/><path d="M0 520 C150 500 250 540 400 520 C550 500 650 540 800 520 C950 500 1050 540 1200 520 C1350 500 1450 540 1600 520"/>
    <path d="M100 620 C250 600 350 640 500 620 C650 600 750 640 900 620 C1050 600 1150 640 1300 620"/><path d="M300 720 C450 700 550 740 700 720 C850 700 950 740 1100 720"/>`,
  road: `<path d="M0 640 C250 560 380 420 620 470 C860 520 900 330 1150 300 C1350 280 1450 360 1600 330"/>
    <path d="M0 700 C250 620 380 480 620 530 C860 580 900 390 1150 360 C1350 340 1450 420 1600 390"/><circle cx="1260" cy="190" r="70"/>`,
  pitch: `<rect x="220" y="150" width="1160" height="600"/><path d="M800 150 L800 750"/><circle cx="800" cy="450" r="110"/>
    <rect x="220" y="320" width="150" height="260"/><rect x="1230" y="320" width="150" height="260"/><circle cx="800" cy="450" r="8"/>`,
};

const products = {
  "aurelia-runner": ["sneaker", "#EDE4FF", "#C4B5FD"],
  "velour-court-sneaker": ["court", "#F5F0FF", "#DDD6FE"],
  "summit-trail-boot": ["boot", "#EEE9FB", "#C7BCF2"],
  "regalia-track-jacket": ["jacket", "#E9DDFF", "#A78BFA"],
  "silk-touch-training-tee": ["tee", "#F6F0FF", "#DDD6FE"],
  "contour-performance-legging": ["legging", "#EADFFD", "#B9A3F5"],
  "monarch-duffel": ["duffel", "#F1EAFE", "#C4B5FD"],
  "laurel-sport-cap": ["cap", "#F4EEFF", "#D2C4FC"],
  "chrono-sport-watch": ["watch", "#E8E0FA", "#A995EE"],
  "crystal-hydration-bottle": ["bottle", "#F7F2FF", "#DCD0FD"],
  "elite-carbon-racket": ["racket", "#ECE3FF", "#B8A4F7"],
  "match-pro-football": ["ball", "#F3EDFF", "#CDBEFB"],
};

const eventsMap = {
  "riviera-half-marathon": ["coast", "#7C3AED", "#C4B5FD"],
  "alpine-trail-classic": ["mountain", "#6D28D9", "#A78BFA"],
  "grand-slam-pro-am": ["courtTop", "#5B21B6", "#8B5CF6"],
  "open-water-crossing": ["lake", "#6D28D9", "#C4B5FD"],
  "city-cycle-gran-fondo": ["road", "#7C3AED", "#DDD6FE"],
  "charity-football-gala": ["pitch", "#4C1D95", "#7C3AED"],
};

function productSvg(motif, from, to) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="0.75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="800" height="1000" fill="url(#bg)"/>
  <circle cx="400" cy="470" r="330" fill="url(#glow)"/>
  <ellipse cx="400" cy="800" rx="250" ry="22" fill="${INK}" opacity="0.08"/>
  <g transform="translate(100 170) scale(1.5)" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${motifs[motif]}</g>
</svg>
`;
}

function eventSvg(scene, from, to) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <g fill="none" stroke="#FAF5FF" stroke-opacity="0.85" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${eventScenes[scene]}</g>
</svg>
`;
}

function write(rel, content) {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

for (const [slug, [motif, from, to]] of Object.entries(products)) write(`products/${slug}.svg`, productSvg(motif, from, to));
for (const [slug, [scene, from, to]] of Object.entries(eventsMap)) write(`events/${slug}.svg`, eventSvg(scene, from, to));
console.log(`Wrote ${Object.keys(products).length} product and ${Object.keys(eventsMap).length} event images to ${root}`);
