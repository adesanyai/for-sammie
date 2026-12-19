/* ============ MUSEUM PAGE ============ */
const M = SITE.museum;
document.querySelectorAll("[data-text]").forEach(el => el.textContent = M[el.dataset.text]);
splitLetters(document.querySelector(".museum-title"));

// 1. Build the exhibits (frame + label) from content.js
const wall = document.querySelector(".exhibits");
M.exhibits.forEach((ex, i) => {
  wall.insertAdjacentHTML("beforeend", `
    <article class="exhibit" style="--i:${i}">
      <button class="frame" aria-label="Look closer at ${ex.title}">
        <div class="art">
          <span class="icon" aria-hidden="true">✦</span>
          <small class="ph">Add ${ex.photo}</small>
          <img src="${ex.photo}" alt="${ex.title}" loading="lazy" onerror="this.remove()">
        </div>
      </button>
      <div class="placard">
        <small>Exhibit No. ${String(i + 1).padStart(2, "0")}</small>
        <h3>${ex.title}</h3>
      </div>
    </article>`);
});
// 2. Frames tilt in 3D under the finger/mouse, and open when tapped
const box = document.querySelector(".lightbox");
wall.querySelectorAll(".frame").forEach(f => {
  f.onpointermove = e => {
    const r = f.getBoundingClientRect();
    f.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 16 + "deg");
    f.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 16 + "deg");
  };
  f.onpointerleave = () => { f.style.setProperty("--rx", "0deg"); f.style.setProperty("--ry", "0deg"); };
  f.onclick = () => {
    const ex = f.closest(".exhibit");
    box.querySelector(".box-inner").innerHTML = ex.querySelector(".art").outerHTML + ex.querySelector(".placard").outerHTML;
    box.showModal(); Sound.chime();
  };
});
box.querySelector(".close").onclick = () => box.close();
box.onclick = e => { if (e.target === box) box.close(); };   // tap outside to close

// 3. Memory lane: build the stops
const lane = document.querySelector(".lane"), svg = lane.querySelector("svg");
const road = svg.querySelector(".road"), glow = svg.querySelector(".glow");
const steps = svg.querySelector(".steps"), orb = svg.querySelector(".orb");
M.lane.forEach(m => {
  const words = m.text.split(" ").map((w, i) => `<span class="w" style="--w:${i}">${w}</span>`).join(" ");
  lane.insertAdjacentHTML("beforeend", `
    <article class="stop"><div class="memory">
      <span class="lantern" aria-hidden="true"></span>
      <span class="when">${m.when}</span><h3>${m.title}</h3><p>${words}</p>
    </div></article>`);
});
const stops = [...lane.querySelectorAll(".stop")];

// 4. Draw a winding path through every memory
let len = 0, lastStep = 0;
function buildPath() {
  const w = lane.clientWidth, h = lane.clientHeight, narrow = w < 700;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const pts = [[w / 2, 0], ...stops.map((s, i) =>
    [w * (i % 2 ? (narrow ? .88 : .78) : (narrow ? .12 : .22)), s.offsetTop + s.offsetHeight / 2]), [w / 2, h]];
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2;
    d += ` C${x0},${my} ${x1},${my} ${x1},${y1}`;
  }
  road.setAttribute("d", d); glow.setAttribute("d", d);
  len = glow.getTotalLength(); glow.style.strokeDasharray = len;
  steps.innerHTML = ""; lastStep = 0; walk();
}

// 5. As she scrolls: light flows, the orb walks, footprints appear
function walk() {
  const r = lane.getBoundingClientRect();
  const at = len * Math.min(1, Math.max(0, (innerHeight * .55 - r.top) / r.height));
  glow.style.strokeDashoffset = len - at;
  const p = glow.getPointAtLength(at); orb.setAttribute("cx", p.x); orb.setAttribute("cy", p.y);
  while (lastStep + 26 < at) {
    lastStep += 26;
    const a = glow.getPointAtLength(lastStep), b = glow.getPointAtLength(lastStep + 1);
    const ang = Math.atan2(b.y - a.y, b.x - a.x), side = (lastStep / 26) % 2 ? 5 : -5;
    const x = a.x - Math.sin(ang) * side, y = a.y + Math.cos(ang) * side;
    steps.insertAdjacentHTML("beforeend",
      `<ellipse class="step" cx="${x}" cy="${y}" rx="2.4" ry="4" transform="rotate(${ang * 57.3 + 90} ${x} ${y})"/>`);
  }
}
addEventListener("scroll", walk, { passive: true });
addEventListener("resize", buildPath);
document.fonts.ready.then(buildPath);

// 6. Things rise into view as she scrolls to them
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .35 });
document.querySelectorAll(".exhibit, .stop").forEach(el => io.observe(el));