/* ============ CELEBRATION PAGE ============ */
const C = SITE.celebration;
document.querySelectorAll("[data-text]").forEach(el => el.textContent = C[el.dataset.text]);
const nameEl = document.querySelector(".hero .name"); nameEl.textContent = SITE.name; splitLetters(nameEl);
document.querySelector(".her-photo img").src = C.photo;
document.querySelector(".her-photo small").textContent = "Add " + C.photo;

// 1. Blooming flowers (colour, centre colour, position, size, delay)
function flower(color, center) {
  let s = '<svg viewBox="-50 -50 100 100" aria-hidden="true">';
  [[8, 46, 18, 0], [8, 32, 13, 22.5], [6, 18, 8, 0]].forEach(([n, len, w, off], ring) => {
    for (let i = 0; i < n; i++) s += `<ellipse class="petal r${ring}" cy="${-len / 2}" rx="${w}" ry="${len / 2}" transform="rotate(${i * 360 / n + off})" fill="${color}"/>`;
  });
  return s + `<circle r="7" fill="${center}"/></svg>`;
}
[["#d48c98", "#e9c98b", "left:-4%;bottom:-4%", 200, 4.5], ["#f7dadb", "#b76e79", "left:12%;bottom:-6%", 130, 5],
 ["#b76e79", "#f5dca5", "left:2%;bottom:14%", 100, 5.4], ["#e9b8bd", "#e9c98b", "right:-4%;bottom:-4%", 200, 4.7],
 ["#f7dadb", "#d48c98", "right:12%;bottom:-6%", 130, 5.2], ["#d48c98", "#fff4d6", "right:2%;bottom:14%", 100, 5.6]]
  .forEach(([c, mid, pos, size, d]) => {
    const f = document.createElement("div"); f.className = "flower";
    f.style.cssText = `${pos};width:clamp(${size * .5}px,${size / 6}vw,${size}px);--d:${d}s`;
    f.innerHTML = flower(c, mid); document.querySelector(".hero").append(f);
  });

// 2. Confetti when "Happy Birthday" appears
setTimeout(() => { confetti(); Sound.chime(); }, 5200);

// 3. The cake: blow out candles → wishes launch like fireworks
const stage = document.querySelector(".cake-stage");
const small = matchMedia("(max-width: 600px)").matches;
// spots around the cake [left %, top %]: alternating left / right, last one on top
const slots = small ? [[22, 5], [78, 11], [15, 46], [85, 52], [50, 22]]
                    : [[16, 14], [84, 20], [11, 52], [89, 58], [50, 7]];
let left = C.wishes.length, n = 0;

function finale() {                                // all candles out: confetti, then the pop-up
  confetti(240); Sound.chime(); setTimeout(() => Sound.chime(), 400);
  const r = document.querySelector(".cake").getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 60);
  const modal = document.querySelector(".finale-modal");
  setTimeout(() => modal.showModal(), 1400);
  modal.querySelector(".stay").onclick = () => modal.close();
}

C.wishes.forEach(wish => {
  const b = document.createElement("button"); b.className = "candle";
  b.setAttribute("aria-label", "Blow out candle");
  b.innerHTML = '<span class="flame"></span><i></i>';
  b.onclick = () => {
    if (b.classList.contains("out")) return;
    b.classList.add("out"); Sound.pop();
    const smoke = document.createElement("span"); smoke.className = "smoke"; b.append(smoke);

    // where the firework starts (the candle) and where it explodes (a spot + a little randomness)
    const [sx, sy] = slots[n++], tx = sx + (Math.random() * 4 - 2), ty = sy + (Math.random() * 4 - 2);
    const sr = stage.getBoundingClientRect(), fr = b.getBoundingClientRect();
    const x0 = fr.left + fr.width / 2 - sr.left, y0 = fr.top + 20 - sr.top;
    const x1 = sr.width * tx / 100, y1 = sr.height * ty / 100;

    const rocket = document.createElement("span"); rocket.className = "rocket";
    rocket.style.left = x0 + "px"; rocket.style.top = y0 + "px"; stage.append(rocket);
    rocket.animate([{ transform: "translate(0, 0)" }, { transform: `translate(${x1 - x0}px, ${y1 - y0}px)` }],
      { duration: calm ? 0 : 900, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => {
      rocket.remove();
      const r2 = stage.getBoundingClientRect(); burst(r2.left + x1, r2.top + y1, 40); Sound.chime();
      const w = document.createElement("p"); w.className = "wish"; w.textContent = wish;
      w.style.left = tx + "%"; w.style.top = ty + "%"; stage.append(w);
      if (--left === 0) setTimeout(finale, 900);
    };
  };
  document.querySelector(".candles").append(b);
});