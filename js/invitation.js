/* ============ INVITATION PAGE ============ */
const T = SITE.invitation;
document.querySelectorAll("[data-text]").forEach(el => el.textContent = T[el.dataset.text]);
document.querySelectorAll(".name").forEach(el => el.textContent = SITE.name);

// 1. Intro: the rolling mandala with her name
makeMandala(document.querySelector(".roller .mandala"));
splitLetters(document.querySelector(".roller .name"));

// 2. Break the seal → envelope opens → invitation appears
const seal = document.querySelector(".seal");
seal.onclick = () => {
  Sound.start(); Sound.pop(); Sound.chime();
  const r = seal.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 50);
  document.body.classList.add("opened");
  setTimeout(() => {
    document.body.classList.add("revealed");
    splitLetters(document.querySelector(".invite .name")); Sound.chime();
  }, 2400);
};

// 3. Countdown + locked button until midnight on her birthday
const enter = document.getElementById("enterBtn"), note = document.querySelector(".lock-note");
enter.addEventListener("click", () => {          // little "not yet" shake if locked
  if (!enter.href) enter.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" },
    { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 350 });
});
function tick() {
  const now = Date.now() + (serverOffset ?? 0);              // countdown uses internet time when available
  const diff = birthdayStart - now;
  const box = document.querySelector(".count"), label = document.querySelector(".count-label");
  if (diff > 0) {                                            // still counting down
    const s = Math.floor(diff / 1000), vals = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    box.querySelectorAll("b").forEach((b, i) => b.textContent = String(vals[i]).padStart(2, "0"));
  } else {                                                   // the day has come
    box.hidden = true; label.classList.add("big");
    label.textContent = diff > -86400000 ? T.today : T.after;
  }
  if (isUnlocked()) {                                        // both clocks agree: open the door
    enter.classList.remove("locked"); enter.href = "celebration.html"; enter.removeAttribute("aria-disabled"); note.hidden = true;
  } else {                                                   // keep it locked
    enter.classList.add("locked"); enter.removeAttribute("href"); enter.setAttribute("aria-disabled", "true"); note.hidden = false;
  }
}
tick(); lockReady.then(() => { tick(); setInterval(tick, 1000); });
tick(); setInterval(tick, 1000);
// 4. Start the show only when the page and fonts are ready (max wait: 4 seconds)
Promise.race([
  Promise.all([document.fonts.ready, new Promise(r => addEventListener("load", r))]),
  new Promise(r => setTimeout(r, 4000)),
]).then(() => {
  document.body.classList.add("start");
  setTimeout(() => document.querySelector(".intro")?.remove(), 6000);
});