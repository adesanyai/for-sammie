/* ============ LETTER PAGE ============ */
const L = SITE.letter;
document.querySelectorAll("[data-text]").forEach(el => el.textContent = L[el.dataset.text]);
document.querySelector(".from").textContent = SITE.from;

// 1. Build the letter: paragraphs + two polaroids
const body = document.querySelector(".letter-body");
const polaroid = (src, side) => `<figure class="polaroid ${side} reveal"><span aria-hidden="true">🌸</span>
  <small>Add ${src}</small><img src="${src}" alt="${SITE.nickname}" onerror="this.remove()"></figure>`;
L.paragraphs.forEach((p, i) => {
  if (i === 1) body.insertAdjacentHTML("beforeend", polaroid(L.photos[0], "right"));
  if (i === 3) body.insertAdjacentHTML("beforeend", polaroid(L.photos[1], "left"));
  body.insertAdjacentHTML("beforeend", `<p class="reveal">${p}</p>`);
});
const list = document.querySelector(".prayers");
L.prayers.forEach((t, i) => list.insertAdjacentHTML("beforeend", `<li style="--i:${i}">${t}</li>`));

// 2. Tap the moon: the letter unfolds, then opens fully
document.querySelector(".unfold").onclick = () => {
  Sound.chime(); document.body.classList.add("unfolding");
  setTimeout(() => Sound.pop(), 700);
  setTimeout(() => { document.body.classList.add("opened"); scrollTo(0, 0); Sound.chime(); }, calm ? 0 : 2300);
};

// 3. Each part "writes" itself in as she scrolls
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in"); io.unobserve(e.target);
  if (e.target.classList.contains("prayers")) Sound.chime();
}), { threshold: .2 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));