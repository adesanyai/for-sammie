/* ============ MAIN.JS — shared magic for every page ============ */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. Twinkling stars + shooting stars */
/* 1. Sky: stars with depth, shooting stars, falling rose petals */
const cv = document.createElement("canvas"); cv.id = "stars"; document.body.prepend(cv);
const cx = cv.getContext("2d"); let stars = [], petals = [], shoot = null, mx = 0, my = 0;
function newPetal() {
  return { x: Math.random() * cv.width, y: -20 - Math.random() * cv.height, s: Math.random() * 6 + 5,
    v: Math.random() * .6 + .4, a: Math.random() * 6.3, c: Math.random() < .5 ? "#d48c98" : "#f7dadb" };
}
function sizeSky() {
  cv.width = innerWidth; cv.height = innerHeight;
  stars = Array.from({ length: Math.min(260, innerWidth / 4) }, () => ({ x: Math.random() * cv.width,
    y: Math.random() * cv.height, r: Math.random() * 1.4 + .3, p: Math.random() * 6.3, z: Math.random() * .9 + .1 }));
  petals = Array.from({ length: innerWidth < 600 ? 12 : 22 }, newPetal);
}
addEventListener("pointermove", e => {
  mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
  document.documentElement.style.setProperty("--mx", mx); document.documentElement.style.setProperty("--my", my);
});
function drawSky(t) {
  cx.clearRect(0, 0, cv.width, cv.height);
  for (const s of stars) {                       // stars: closer ones move more = depth
    cx.globalAlpha = .35 + .65 * Math.abs(Math.sin(t / 1400 + s.p)); cx.fillStyle = "#fff4d6";
    cx.beginPath(); cx.arc(s.x - mx * 50 * s.z, s.y - my * 50 * s.z, s.r * s.z + .2, 0, 7); cx.fill();
  }
  if (!shoot && Math.random() < .004) shoot = { x: Math.random() * cv.width, y: 0, l: 1 };
  if (shoot) {
    cx.globalAlpha = shoot.l; cx.strokeStyle = "#e9c98b"; cx.lineWidth = 1.5;
    cx.beginPath(); cx.moveTo(shoot.x, shoot.y); cx.lineTo(shoot.x - 80, shoot.y - 40); cx.stroke();
    shoot.x += 9; shoot.y += 4.5; shoot.l -= .015; if (shoot.l <= 0) shoot = null;
  }
  for (const p of petals) {                      // petals tumble and sway as they fall
    p.y += p.v; p.x += Math.sin(t / 1000 + p.a) * .6; p.a += .01;
    if (p.y > cv.height + 20) Object.assign(p, newPetal(), { y: -20 });
    cx.save(); cx.globalAlpha = .75; cx.translate(p.x, p.y); cx.rotate(p.a * 2);
    cx.scale(1, Math.abs(Math.sin(p.a * 3)) * .6 + .4); cx.fillStyle = p.c;
    cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .6, 0, 0, 7); cx.fill(); cx.restore();
  }
  if (!calm) requestAnimationFrame(drawSky);
}
sizeSky(); addEventListener("resize", sizeSky); requestAnimationFrame(drawSky);

/* 2. Moon menu + sound button (added to every page automatically) */
const pages = [["index.html","The Invitation"],["celebration.html","The Celebration"],["museum.html","Our Little Museum"],["letter.html","A Letter"],["funroom.html","The Fun Room"],["final.html","The Last Surprise"]];
const here = location.pathname.split("/").pop() || "index.html";
document.body.insertAdjacentHTML("beforeend", `
  <button class="ctrl" id="menuBtn" aria-label="Open menu" aria-expanded="false">☾</button>
  <button class="ctrl" id="soundBtn" aria-label="Sound on">♪</button>
  <nav id="menu">${pages.map(([f, n]) => `<a href="${f}" ${f === here ? 'aria-current="page"' : ""}>${n}</a>`).join("")}</nav>
  <div id="veil"></div>`);
const menu = document.getElementById("menu"), menuBtn = document.getElementById("menuBtn");
menuBtn.onclick = () => {
  const open = menu.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", open); menuBtn.textContent = open ? "✕" : "☾"; Sound.chime();
};

/* Lock: pages open only when BOTH her phone's clock AND the internet's clock say it's her birthday */
const birthdayStart = new Date(SITE.birthday + "T00:00:00+01:00");   // midnight, Nigeria time
let internetBase = null, perfBase = 0;       // real time from the server + the stopwatch reading when we got it
function internetNow() { return internetBase + (performance.now() - perfBase); }   // stopwatch can't be changed in settings
async function syncInternetTime() {
  try {
    const r = await fetch(location.href, { method: "HEAD", cache: "no-store" });
    const d = new Date(r.headers.get("Date")).getTime();
    if (!isNaN(d)) { internetBase = d; perfBase = performance.now(); }
  } catch {}                                 // no internet → stays locked
}
function isUnlocked() {
  if (SITE.testMode) return true;
  if (internetBase === null) return false;   // couldn't check → stay locked
  return Date.now() >= birthdayStart && internetNow() >= birthdayStart;   // both must agree
}
function enforceLock() {
  if (isUnlocked()) return;
  if (here !== "index.html") location.replace("index.html");
  menu.querySelectorAll("a:not([href='index.html'])").forEach(a => a.remove());
}
const lockReady = syncInternetTime().then(enforceLock);
// re-check the real time whenever she comes back to the page, and every minute
document.addEventListener("visibilitychange", () => { if (!document.hidden) syncInternetTime().then(enforceLock); });
setInterval(() => syncInternetTime().then(enforceLock), 60000);

function confetti(count = 160) {     // confetti cannons from both sides
  if (calm) return;
  const c = document.createElement("canvas"); c.className = "confetti";
  c.width = innerWidth; c.height = innerHeight; document.body.append(c);
  const x = c.getContext("2d"), cols = ["#e9c98b", "#d48c98", "#f7dadb", "#b76e79", "#fff4d6", "#8e6fd1"];
  const bits = Array.from({ length: count }, (_, i) => ({ x: i % 2 ? 0 : c.width, y: c.height * .75,
    vx: (i % 2 ? 1 : -1) * (Math.random() * 9 + 4), vy: -(Math.random() * 14 + 9),
    r: Math.random() * 6.3, w: Math.random() * 8 + 6, c: cols[i % cols.length] }));
  let f = 0;
  (function draw() {
    x.clearRect(0, 0, c.width, c.height);
    for (const b of bits) {
      b.vy += .25; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.r += .1;
      x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.scale(1, Math.sin(b.r * 2));
      x.fillStyle = b.c; x.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); x.restore();
    }
    if (++f < 280) requestAnimationFrame(draw); else c.remove();
  })();
}

/* 3. Smooth page transitions: any link fades through gold light */
lockReady.then(() => document.body.classList.add("ready"));
document.addEventListener("click", e => {
  const a = e.target.closest("a[href$='.html']"); if (!a) return;
  e.preventDefault(); Sound.chime(); document.body.classList.add("leaving");
  setTimeout(() => location.href = a.href, calm ? 0 : 600);
});
addEventListener("pageshow", () => document.body.classList.remove("leaving"));

/* 4. Sound: soft breeze + little effects, all made in code (no files) */
const Sound = {
  ctx: null, master: null,
  on: (() => { try { return localStorage.getItem("sound") !== "off"; } catch { return true; } })(),
  start() {
    if (this.ctx) return;
    this.ctx = new AudioContext(); this.master = this.ctx.createGain();
    this.master.gain.value = this.on ? 1 : 0; this.master.connect(this.ctx.destination);
    // breeze = gentle filtered noise that rises and falls
    const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * 4, this.ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 500;
    const g = this.ctx.createGain(); g.gain.value = .05;
    const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain(); lfo.frequency.value = .08; lg.gain.value = .03;
    lfo.connect(lg).connect(g.gain); src.connect(f).connect(g).connect(this.master); src.start(); lfo.start();
  },
  tone(freq, dur = 1.2, vol = .12) {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur);
  },
  chime() { this.tone(1318); setTimeout(() => this.tone(1760, 1.5, .08), 90); },
  pop()   { this.tone(520, .25, .2); },
  toggle() {
    this.on = !this.on; try { localStorage.setItem("sound", this.on ? "on" : "off"); } catch {}
    if (this.master) this.master.gain.value = this.on ? 1 : 0; soundUI();
  },
};
const soundBtn = document.getElementById("soundBtn");
function soundUI() { soundBtn.style.opacity = Sound.on ? 1 : .45; soundBtn.setAttribute("aria-label", Sound.on ? "Mute sound" : "Turn sound on"); }
soundBtn.onclick = () => { Sound.start(); Sound.toggle(); }; soundUI();
addEventListener("pointerdown", () => Sound.start(), { once: true }); // phones need a tap first

/* 5. Golden sparkle trail behind finger / mouse */
let lastSpark = 0;
addEventListener("pointermove", e => {
  if (calm || e.timeStamp - lastSpark < 40) return; lastSpark = e.timeStamp;
  const s = document.createElement("span"); s.className = "spark";
  s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; s.style.setProperty("--dx", (Math.random() * 30 - 15) + "px");
  document.body.append(s); setTimeout(() => s.remove(), 900);
});
/* 6. Helpers used on many pages */
function makeMandala(el) {           // draws the gold rosette
  let s = '<svg viewBox="-100 -100 200 200" aria-hidden="true">';
  for (let i = 0; i < 12; i++) s += `<rect x="-50" y="-50" width="100" height="100" transform="rotate(${i * 7.5})" pathLength="1" style="animation-delay:${i * .15}s"/>`;
  for (let i = 0; i < 16; i++) s += `<ellipse cy="-78" rx="7" ry="18" transform="rotate(${i * 22.5})" pathLength="1" style="animation-delay:${1 + i * .08}s"/>`;
  [30, 62, 96].forEach((r, i) => s += `<circle r="${r}" pathLength="1" style="animation-delay:${.5 + i * .3}s"/>`);
  el.innerHTML = s + "</svg>";
}
function splitLetters(el) {          // splits words into letters so each can animate (words never break)
  const text = el.textContent; el.setAttribute("aria-label", text); let i = 0;
  el.innerHTML = text.split(" ").map(word =>
    `<span class="word" aria-hidden="true">${[...word].map(c => `<span style="--i:${i++}">${c}</span>`).join("")}</span>`
  ).join(" ");
}
function burst(x, y, count = 36) {   // explodes gold & rose sparkles from a point
  const colors = ["#e9c98b", "#f2c4b0", "#d48c98", "#fff4d6"];
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span"), a = Math.random() * 6.3, d = 60 + Math.random() * 140;
    s.className = "burst"; s.style.left = x + "px"; s.style.top = y + "px";
    s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px");
    s.style.setProperty("--c", colors[i % 4]); document.body.append(s); setTimeout(() => s.remove(), 1300);
  }
}
