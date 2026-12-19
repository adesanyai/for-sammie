/* ============ FINAL SURPRISE ============ */
const FN = SITE.final;
document.querySelectorAll("[data-text]").forEach(el => el.textContent = FN[el.dataset.text]);
document.querySelector(".truths").innerHTML = FN.lines.map(l => `<p>${l}</p>`).join("");
document.querySelector(".portrait img").src = FN.photo;
document.querySelector(".portrait small").textContent = "Add " + FN.photo;
document.querySelector(".sign").textContent = "With love, " + SITE.from;

// 1. Stars that gather into her name, then explode
const cvs = document.querySelector(".word"), g = cvs.getContext("2d");
let parts = [], phase = "", t0 = 0;
function makeWord() {
  const w = cvs.width = innerWidth, h = cvs.height = innerHeight;
  const off = document.createElement("canvas"); off.width = w; off.height = h;
  const o = off.getContext("2d"), text = SITE.nickname.toUpperCase();      // SAMMIE
  const size = Math.min(w * .9 / (text.length * .78), h * .2);
  o.font = `700 ${size}px "Cinzel Decorative", serif`; o.textAlign = "center"; o.textBaseline = "middle";
  o.fillStyle = "#fff"; o.fillText(text, w / 2, h * .2);
  const data = o.getImageData(0, 0, w, h).data, gap = Math.max(4, Math.round(size / 22));
  parts = [];
  for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap)
    if (data[(y * w + x) * 4 + 3] > 128) parts.push({ tx: x, ty: y, x: Math.random() * w, y: Math.random() * h,
      vx: 0, vy: 0, s: Math.random() * 1.5 + 1.2, c: Math.random() < .5 ? "#e9c98b" : "#f3c9cc", p: Math.random() * 6 });
}
function frame(t) {
  const e = t - t0;
  g.clearRect(0, 0, cvs.width, cvs.height); g.globalCompositeOperation = "lighter";
  for (const p of parts) {
    if (phase === "gather") { p.x += (p.tx - p.x) * .07; p.y += (p.ty - p.y) * .07; }
    else { p.vy += .05; p.x += p.vx; p.y += p.vy; p.s *= .985; }
    g.globalAlpha = .6 + .4 * Math.sin(t / 180 + p.p); g.fillStyle = p.c;
    g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill();
  }
  if (phase === "gather" && e > 2600) explode();
  if (phase === "explode" && e > 7500) return g.clearRect(0, 0, cvs.width, cvs.height);
  requestAnimationFrame(frame);
}

/* 7. Soft background music: put your track at audio/music.mp3 (it simply stays silent if the file is missing) */
const Music = { el: new Audio("audio/music.mp4"), ok: true };
Music.el.loop = true; Music.el.volume = 0.30;        // 0 = silent, 1 = full. Keep it low.
Music.el.onerror = () => { Music.ok = false; };
Music.el.addEventListener("loadedmetadata", () => {   // carry on from where the last page stopped
  try { const t = parseFloat(sessionStorage.getItem("musicTime")); if (t && t < Music.el.duration) Music.el.currentTime = t; } catch {}
});
function playMusic() { if (Sound.on && Music.ok) Music.el.play().catch(() => {}); }
addEventListener("pointerdown", playMusic, { once: true });      // phones need a tap first
soundBtn.addEventListener("click", () => { Sound.on ? playMusic() : Music.el.pause(); });
setInterval(() => { try { sessionStorage.setItem("musicTime", Music.el.currentTime); } catch {} }, 1000);

// 2. The explosion → the name appears at once, then photo and words
function explode() {
  phase = "explode";
  const cx = cvs.width / 2, cy = cvs.height * .2;
  for (const p of parts) {
    const a = Math.atan2(p.y - cy, p.x - cx), sp = Math.random() * 8 + 2;
    p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp - 2;
  }
  Sound.pop(); Sound.chime(); confetti(220); reveal();
}
function reveal() {
  document.body.classList.add("reveal");
  const n = document.querySelector(".final-name");
  n.textContent = SITE.nickname; splitLetters(n);          // SAMMIE
  setTimeout(() => { confetti(240); Sound.chime(); }, calm ? 0 : 7000);   // second confetti when "Happy Birthday" arrives
}

// 3. Start when she's ready
document.querySelector(".ready").onclick = async () => {
  Sound.start(); Sound.chime(); document.body.classList.add("dark");
  if (calm) return reveal();
  await document.fonts.load('700 40px "Cinzel Decorative"');
  makeWord(); phase = "gather"; t0 = performance.now();
  requestAnimationFrame(frame);
};
document.querySelector(".replay").onclick = () => location.reload();