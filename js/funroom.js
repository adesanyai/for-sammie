/* ============ FUN ROOM ============ */
const F = SITE.fun;
document.querySelectorAll("[data-text]").forEach(el => el.textContent = F[el.dataset.text]);
splitLetters(document.querySelector(".fun-title"));

// A little polaroid used by the gift and the hidden stars
const snap = (src, caption) => `<figure class="snap"><span aria-hidden="true">🌸</span><small>Add ${src}</small>
  <img src="${src}" alt="${SITE.nickname}" onerror="this.remove()"><figcaption>${caption}</figcaption></figure>`;

/* ---------- 2. Gift box ---------- */
const gift = document.querySelector(".gift");
gift.onclick = () => {
  if (gift.classList.contains("open")) return;
  gift.classList.add("open"); Sound.pop(); Sound.chime();
  const r = gift.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 50);
  const out = document.querySelector(".gift-reveal");
  out.innerHTML = snap(F.giftPhoto, F.giftCaption);
  setTimeout(() => out.classList.add("show"), 600);
};

/* ---------- 3. Hidden stars [section, top, left] ---------- */
const starSpots = [[".fun-hero", "72%", "8%"], [".gift-room", "84%", "5%"], [".game-room", "3%", "4%"], [".hidden-room", "86%", "90%"]];
const starButtons = [];
let found = 0;
starSpots.forEach(([where, top, left]) => {
  const s = document.createElement("button");
  s.className = "star"; s.textContent = "✦"; s.setAttribute("aria-label", "Hidden star");
  s.style.top = top; s.style.left = left;
  s.onclick = () => {
    if (s.disabled) return;                                   // already found: ignore
    s.disabled = true; s.classList.add("found"); found++; Sound.chime();
    const r = s.getBoundingClientRect(); burst(r.left + 22, r.top + 22, 24);
    document.querySelector(".found-count").textContent = `${found} / ${starSpots.length} found`;
    if (found === starSpots.length) {                         // all found!
      document.querySelector(".hint-btn").style.display = "none";
      const out = document.querySelector(".hidden-reveal");
      out.innerHTML = snap(F.hiddenPhoto, F.hiddenCaption) + `<p class="hidden-note">${F.hiddenNote}</p>`;
      out.classList.add("show"); confetti();
    }
  };
  document.querySelector(where).append(s);
  starButtons.push(s);
});
document.querySelector(".found-count").textContent = `0 / ${starSpots.length} found`;

/* ---------- 4. Hints: point to the next star she hasn't found ---------- */
function showToast(text) {
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
  t.textContent = text; document.body.append(t); setTimeout(() => t.remove(), 4600);
}
document.querySelector(".hint-btn").onclick = () => {
    const i = starButtons.findIndex(s => !s.disabled); if (i < 0) return;
    const s = starButtons[i];
  s.scrollIntoView({ behavior: "smooth", block: "center" });
  s.classList.add("hinted"); setTimeout(() => s.classList.remove("hinted"), 5000);
  showToast(F.starHints[i]); Sound.chime();
};

/* ---------- 5. Dramatic Samoo pop-ups ---------- */
let popNum = 0;
setTimeout(() => {
  showToast(F.popups[popNum++ % F.popups.length]); Sound.pop();
  setInterval(() => { showToast(F.popups[popNum++ % F.popups.length]); Sound.pop(); }, 14000);
}, 4000);

/* ---------- 6. Balloon Pop Frenzy ---------- */
const arena = document.querySelector(".arena");
const hud = document.querySelector(".hud");
const panel = document.querySelector(".arena-panel");
const balloonColors = ["#d48c98", "#e9b8bd", "#b76e79", "#f2c4b0", "#8e6fd1"];
let score = 0, timeLeft = 0, playing = false, spawnTimer, clock;

function hudUpdate() { hud.innerHTML = `<span>⏱ ${timeLeft}s</span><span>🎈 ${score}</span>`; }
function floatText(e, text) {
  const r = arena.getBoundingClientRect(), f = document.createElement("span");
  f.className = "plus"; f.textContent = text;
  f.style.left = e.clientX - r.left + "px"; f.style.top = e.clientY - r.top + "px";
  arena.append(f); setTimeout(() => f.remove(), 1200);
}
function spawn() {
  if (!playing) return;
  const speed = 1 - timeLeft / F.gameTime;                    // 0 at the start → 1 at the end (faster!)
  const gold = Math.random() < .08, b = document.createElement("button");
  b.className = "balloon" + (gold ? " gold" : ""); b.setAttribute("aria-label", "Pop balloon");
  b.style.left = Math.random() * 84 + "%";
  b.style.setProperty("--c", balloonColors[Math.floor(Math.random() * balloonColors.length)]);
  arena.append(b);
  const fly = b.animate([{ transform: "translateY(0)" }, { transform: `translateY(-${arena.clientHeight + 130}px)` }],
    { duration: 3600 - speed * 2200 });
  fly.onfinish = () => b.remove();
  b.onpointerdown = e => {
    e.preventDefault(); fly.cancel(); b.remove(); Sound.pop(); burst(e.clientX, e.clientY, gold ? 30 : 12);
    score += gold ? 5 : 1; hudUpdate();
    floatText(e, gold ? "+5 " + F.goldenMsgs[Math.floor(Math.random() * F.goldenMsgs.length)] : "+1");
  };
  spawnTimer = setTimeout(spawn, 600 - speed * 400);
}
function endGame() {
  playing = false; clearInterval(clock); clearTimeout(spawnTimer);
  arena.querySelectorAll(".balloon").forEach(b => b.remove());
  const win = score >= F.gameTarget;
  panel.querySelector(".result").textContent = `${win ? F.gameWin : F.gameLose} (${score} points)`;
  panel.querySelector(".game-btn").textContent = F.gameAgain;
  panel.hidden = false;
  if (win) { confetti(); Sound.chime(); }
}
document.querySelector(".game-btn").onclick = () => {
  score = 0; timeLeft = F.gameTime; playing = true; panel.hidden = true;
  hudUpdate(); Sound.chime(); spawn();
  clock = setInterval(() => { timeLeft--; hudUpdate(); if (timeLeft <= 0) endGame(); }, 1000);
};