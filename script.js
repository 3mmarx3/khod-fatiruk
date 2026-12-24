/* =========================================================
   خد فطيرك — interactions
   ========================================================= */

/* ---------- menu data (14 حشوة) ---------- */
const BASE_PRICE = 220;
const TOPPINGS = [
  { name: "جبنة فيتا",  price: 10, img: "assets/top00.png" },
  { name: "موتزاريلا",  price: 10, img: "assets/top01.png" },
  { name: "جبنة رومي",  price: 20, img: "assets/top02.png" },
  { name: "سجق",        price: 15, img: "assets/top03.png" },
  { name: "بسطرمة",     price: 25, img: "assets/top04.png" },
  { name: "بيبروني",    price: 25, img: "assets/top05.png" },
  { name: "زيتون أخضر", price: 10, img: "assets/top06.png" },
  { name: "لحمة مفرومة", price: 15, img: "assets/top07.png" },
  { name: "فلفل حار",   price: 10, img: "assets/top08.png" },
  { name: "فلفل ألوان", price: 10, img: "assets/top09.png" },
  { name: "زيتون أسود", price: 5,  img: "assets/top10.png" },
  { name: "فراخ",       price: 15, img: "assets/top11.png" },
  { name: "بصل",        price: 5,  img: "assets/top12.png" },
  { name: "خضرة",       price: 5,  img: "assets/top13.png" },
];

const stage = document.getElementById("menuStage");
const centerFeteer = document.getElementById("centerFeteer");
const feteerToppings = document.getElementById("feteerToppings");
const priceEl = document.getElementById("priceValue");
const extraEl = document.getElementById("extraValue");
const selCountEl = document.getElementById("selCount");
const cartBadge = document.getElementById("cartBadge");
const toast = document.getElementById("toast");
const toastText = document.getElementById("toastText");

/* بيبروني مختارة من البداية: 220 + 25 = 245 زي الفيديو */
const selected = new Set([5]);
let shownTotal = BASE_PRICE;
let puffTimer = null;
const cart = [];
const thumbs = [];

/* ---------- build ring ---------- */
function buildRing() {
  const N = TOPPINGS.length;
  TOPPINGS.forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ring-thumb";
    b.style.setProperty("--i", i);
    b.setAttribute("aria-label", `${t.name} +${t.price} جنيه`);
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = `
      <span class="thumb-circle">
        <img src="${t.img}" alt="${t.name}" width="124" height="124" loading="lazy" />
        <span class="thumb-check"><i class="fa-solid fa-check"></i></span>
      </span>
      <span class="thumb-chip">${t.name} <b class="plus">+${t.price}</b></span>`;
    b.addEventListener("click", () => toggleTopping(i));
    stage.appendChild(b);
    thumbs.push(b);
  });
}

/* ---------- ring positions ---------- */
function layoutRing() {
  const N = TOPPINGS.length;
  const w = stage.clientWidth;
  const h = stage.clientHeight;
  const rx = w * 0.405;
  const ry = h * 0.405;
  const thumb = Math.max(40, Math.round(w * 0.108));
  stage.style.setProperty("--thumb", thumb + "px");
  thumbs.forEach((el, i) => {
    const ang = ((-90 + (i * 360) / N) * Math.PI) / 180;
    el.style.setProperty("--x", (Math.cos(ang) * rx).toFixed(1) + "px");
    el.style.setProperty("--y", (Math.sin(ang) * ry).toFixed(1) + "px");
  });
}

/* ---------- price helpers ---------- */
function currentTotal() {
  let sum = 0;
  selected.forEach((i) => (sum += TOPPINGS[i].price));
  return BASE_PRICE + sum;
}

function animateNumber(from, to) {
  const start = performance.now();
  const dur = 420;
  priceEl.classList.remove("price-pop");
  void priceEl.offsetWidth;
  priceEl.classList.add("price-pop");
  function tick(now) {
    const t = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - t, 3);
    priceEl.textContent = Math.round(from + (to - from) * e);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function refreshTotals(animate = true) {
  const total = currentTotal();
  const extra = total - BASE_PRICE;
  if (animate) animateNumber(shownTotal, total);
  else priceEl.textContent = total;
  shownTotal = total;

  extraEl.textContent = "+" + extra;
  extraEl.classList.remove("price-pop");
  void extraEl.offsetWidth;
  extraEl.classList.add("price-pop");

  selCountEl.textContent = selected.size;
  selCountEl.classList.remove("price-pop");
  void selCountEl.offsetWidth;
  selCountEl.classList.add("price-pop");
}

function toggleTopping(i) {
  if (selected.has(i)) selected.delete(i);
  else selected.add(i);

  thumbs.forEach((el, k) => {
    const on = selected.has(k);
    el.classList.toggle("on", on);
    el.setAttribute("aria-pressed", on ? "true" : "false");
    if (k === i) {
      el.classList.remove("pop");
      void el.offsetWidth;
      el.classList.add("pop");
    }
  });

  /* نبضة في الفطيرة في النص + دخان + حلقة صدمة */
  centerFeteer.classList.remove("pop");
  void centerFeteer.offsetWidth;
  centerFeteer.classList.add("pop");

  centerFeteer.classList.remove("puff");
  void centerFeteer.offsetWidth;
  centerFeteer.classList.add("puff");
  clearTimeout(puffTimer);
  puffTimer = setTimeout(() => centerFeteer.classList.remove("puff"), 900);

  const impact = document.getElementById("feteerImpact");
  impact.classList.remove("go");
  void impact.offsetWidth;
  impact.classList.add("go");

  renderFeteerToppings();
  refreshTotals(true);
}

/* ---------- toppings thrown from the ring ON the feteer ---------- */
function renderFeteerToppings() {
  feteerToppings.innerHTML = "";
  const chosen = [...selected].sort((a, b) => a - b);

  /* مركز الفطيرة عشان نحسب اتجاه الرمية من دائرة الحشوة */
  const spin = feteerToppings.parentElement;
  const c = spin.getBoundingClientRect();
  const cx = c.left + c.width / 2;
  const cy = c.top + c.height / 2;

  chosen.forEach((ti, order) => {
    const t = TOPPINGS[ti];
    const pieces = 3;

    const thumbEl = thumbs[ti] && thumbs[ti].querySelector(".thumb-circle");
    const tr = thumbEl ? thumbEl.getBoundingClientRect() : null;
    const fx = tr && c.width ? tr.left + tr.width / 2 - cx : 0;
    const fy = tr && c.width ? tr.top + tr.height / 2 - cy : -c.height * 0.6;

    for (let k = 0; k < pieces; k++) {
      const ang = ((ti * 137.5 + k * 120) * Math.PI) / 180;
      const rad = 15 + ((ti * 7 + k * 13 + order * 5) % 5) * 4; // 15% .. 31% من نصف القطر
      const px = 50 + Math.cos(ang) * rad;
      const py = 50 + Math.sin(ang) * rad;
      const el = document.createElement("span");
      el.className = "on-feteer";
      el.style.setProperty("--px", px.toFixed(1));
      el.style.setProperty("--py", py.toFixed(1));
      el.style.setProperty("--d", (order * 0.06 + k * 0.1).toFixed(2) + "s");
      el.style.setProperty("--fx", (fx + (k - 1) * 16).toFixed(0) + "px");
      el.style.setProperty("--fy", (fy + (k - 1) * 9).toFixed(0) + "px");
      el.style.setProperty("--fr", (((ti * 47 + k * 70) % 360) - 180) + "deg");
      el.innerHTML = `<img src="${t.img}" alt="" />`;
      feteerToppings.appendChild(el);
    }
  });
}

/* ---------- checkout pop-up ---------- */
const checkout = document.getElementById("checkout");
const ckToppings = document.getElementById("ckToppings");
const ckPrice = document.getElementById("ckPrice");
let lastFocus = null;

function openCheckout() {
  const names = [...selected].sort((a, b) => a - b).map((i) => TOPPINGS[i].name);
  ckToppings.textContent = names.length ? names.join("، ") : "فطير سادة";
  ckPrice.textContent = currentTotal();
  checkout.classList.add("open");
  checkout.setAttribute("aria-hidden", "false");
  document.documentElement.classList.add("checkout-open");
  lastFocus = document.activeElement;
  const closeBtn = document.getElementById("checkoutClose");
  if (closeBtn) closeBtn.focus({ preventScroll: true });
}

function closeCheckout() {
  if (!checkout.classList.contains("open")) return;
  checkout.classList.remove("open");
  checkout.setAttribute("aria-hidden", "true");
  document.documentElement.classList.remove("checkout-open");
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

/* ---------- add to cart ---------- */
document.getElementById("addToCart").addEventListener("click", () => {
  cart.push({ toppings: [...selected].sort((a, b) => a - b), total: currentTotal() });

  const n = (parseInt(cartBadge.textContent, 10) || 0) + 1;
  cartBadge.textContent = n;
  cartBadge.classList.add("bump");
  setTimeout(() => cartBadge.classList.remove("bump"), 300);

  openCheckout();
});

document.getElementById("cartBtn").addEventListener("click", () => {
  if (!cart.length) {
    showToast("السلة فاضية، اختار حشواتك الأول");
    return;
  }
  openCheckout();
});

document.getElementById("checkoutClose").addEventListener("click", closeCheckout);
checkout.querySelector("[data-checkout-close]").addEventListener("click", closeCheckout);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeCheckout();
});
document.getElementById("checkoutOrder").addEventListener("click", () => {
  closeCheckout();
  const n = cart.length;
  showToast(n ? `تم إرسال طلبك — في السلة ${n} فطير` : "تم إرسال طلبك");
});

/* ---------- category tabs ---------- */
document.querySelectorAll(".menu-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".menu-tab").forEach((t) => {
      const active = t === tab;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    centerFeteer.classList.remove("pop");
    void centerFeteer.offsetWidth;
    centerFeteer.classList.add("pop");
  });
});

/* ---------- toast ---------- */
let toastTimer = null;
function showToast(msg) {
  toastText.textContent = msg;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- menu entrance (first time it shows) ---------- */
const menuSection = document.getElementById("menu");
const menuObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("menu-ready");
        menuObs.disconnect();
      }
    });
  },
  { threshold: 0.25 }
);
menuObs.observe(menuSection);

/* ---------- nav spy ---------- */
const navLinks = [...document.querySelectorAll(".nav-link[data-section]")];
const sections = navLinks
  .map((a) => document.querySelector(a.dataset.section))
  .filter(Boolean);
const navObs = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((a) =>
          a.classList.toggle("active", a.dataset.section === "#" + en.target.id)
        );
      }
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => navObs.observe(s));

/* ---------- mobile menu ---------- */
const mobileBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
mobileBtn.addEventListener("click", () => {
  mobileMenu.classList.toggle("hidden");
  mobileBtn.innerHTML = mobileMenu.classList.contains("hidden")
    ? '<i class="fa-solid fa-bars"></i>'
    : '<i class="fa-solid fa-xmark"></i>';
});
mobileMenu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    mobileMenu.classList.add("hidden");
    mobileBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
  })
);

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        io.unobserve(en.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".io-reveal").forEach((el) => io.observe(el));

/* =========================================================
   HERO — split feteer, explosion, man reveal, scroll ride
   ========================================================= */

const ride = document.getElementById("rideFeteer");
const heroStage = document.getElementById("heroStage");
const heroFeteer = document.getElementById("heroFeteer");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutBack = (t) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

function updateRide() {
  const sy = window.scrollY;
  const menuTop = menuSection.offsetTop;
  const stageH = heroStage.offsetHeight;

  /* مدة الانفجار: 38% من طول الهيرو */
  const exDur = Math.max(1, stageH * 0.38);
  const s0 = exDur;              // بداية رحلة الفطيرة للمنيو
  const s1 = menuTop - 70;       // لحظة وصول المنيو لأعلى الشاشة
  const t = clamp01((sy - s0) / Math.max(1, s1 - s0));

  /* الدايرة تتفتح أول ما الفطيرة توصل مكانها */
  if (t >= 0.88 && !menuSection.classList.contains("menu-ready")) {
    menuSection.classList.add("menu-ready");
  }

  if (reduceMotion) {
    ride.style.display = "none";
    centerFeteer.style.opacity = "";
    centerFeteer.style.transform = "";
    return;
  }

  /* 1) الفطيرة تنقسم نصين وتنفجر، والراجل يظهر */
  const p = clamp01(sy / exDur);
  const tp = clamp01(p / 0.55);
  const mp = Math.min(1.06, easeOutBack(clamp01((p - 0.12) / 0.62)));
  heroStage.style.setProperty("--ex", p.toFixed(3));
  heroStage.style.setProperty("--tp", tp.toFixed(3));
  heroStage.style.setProperty("--mp", mp.toFixed(3));

  /* 2) الفطيرة ترجع كاملة وتنزل للمنيو */
  ride.style.display = "block";

  const e = easeInOut(t);
  const popP = clamp01(t / 0.1);
  const popS = popP <= 0 ? 0.001 : Math.max(0.001, easeOutBack(popP));

  /* مكان البداية: مكان الفطيرة في الهيرو وقت بداية الرحلة */
  const f = heroFeteer.getBoundingClientRect();
  const drift = sy - s0;
  const startW = f.width;
  const startX = f.left + f.width / 2;
  const startY = f.top + drift + f.height / 2;

  /* مكان النهاية: مركز الفطيرة في المنيو */
  const c = centerFeteer.getBoundingClientRect();
  const endX = c.left + c.width / 2;
  const endY = c.top + c.height / 2;
  const endW = centerFeteer.offsetWidth;

  const bump = Math.sin(Math.PI * t);
  const x = lerp(startX, endX, e);
  const y = lerp(startY, endY, e);
  const w = lerp(startW, endW, e) * (1 + 0.32 * Math.pow(bump, 1.3)) * popS;
  const rot = 32 * e + (1 - popP) * -10;

  ride.style.left = x.toFixed(1) + "px";
  ride.style.top = y.toFixed(1) + "px";
  ride.style.width = w.toFixed(1) + "px";
  ride.style.transform = `translate(-50%, -50%) rotate(${rot.toFixed(1)}deg)`;
  ride.style.opacity = t <= 0 ? "0" : t < 0.86 ? "1" : Math.max(0, 1 - (t - 0.86) / 0.12).toFixed(3);

  /* الفطيرة الأصلية في المنيو تظهر مع نهاية الرحلة */
  const appear = clamp01((t - 0.76) / 0.22);
  centerFeteer.style.opacity = appear.toFixed(3);
  centerFeteer.style.transform = `translate(-50%, -50%) scale(${(0.72 + 0.28 * appear).toFixed(3)}) rotate(${((1 - appear) * -120).toFixed(1)}deg)`;
}

function rideLoop() {
  updateRide();
  requestAnimationFrame(rideLoop);
}

/* =========================================================
   BRAND WORDMARK — dots of خ / ف / ي jump on scroll
   ========================================================= */
const brandWall = document.querySelector(".brand-wall");
const brandWord = document.getElementById("brandWord");
let brandDots = null;
let brandInView = false;
let dotsTimer = null;

function buildBrandDots() {
  if (!brandWall || !brandWord) return;
  if (brandDots) {
    brandDots.remove();
    brandDots = null;
  }
  const cs = getComputedStyle(brandWord);
  const fs = parseFloat(cs.fontSize);
  const text = brandWord.textContent.trim();
  if (!fs || !text) return;

  const cvs = document.createElement("canvas");
  const ctx = cvs.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const font = `400 ${fs}px "Lalezar", "Cairo", sans-serif`;
  ctx.font = font;
  const m = ctx.measureText(text);
  const asc = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || fs * 0.85;
  const desc = m.fontBoundingBoxDescent || m.actualBoundingBoxDescent || fs * 0.25;
  const tw = Math.max(1, Math.ceil(m.width));
  const th = Math.max(1, Math.ceil(asc + desc));
  cvs.width = tw;
  cvs.height = th;
  ctx.font = font;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000";
  ctx.fillText(text, 0, asc);
  const data = ctx.getImageData(0, 0, tw, th).data;

  /* نشوف أجزاء الحبر المنفصلة: النقط هي الأجزاء الصغيرة */
  const seen = new Uint8Array(tw * th);
  const comps = [];
  for (let i = 0; i < tw * th; i++) {
    if (seen[i] || data[i * 4 + 3] < 70) continue;
    const stack = [i];
    seen[i] = 1;
    let area = 0;
    let x0 = tw, x1 = 0, y0 = th, y1 = 0;
    while (stack.length) {
      const c = stack.pop();
      const x = c % tw;
      const y = (c - x) / tw;
      area++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (x + 1 < tw && !seen[c + 1] && data[(c + 1) * 4 + 3] >= 70) { seen[c + 1] = 1; stack.push(c + 1); }
      if (x > 0 && !seen[c - 1] && data[(c - 1) * 4 + 3] >= 70) { seen[c - 1] = 1; stack.push(c - 1); }
      if (y + 1 < th && !seen[c + tw] && data[(c + tw) * 4 + 3] >= 70) { seen[c + tw] = 1; stack.push(c + tw); }
      if (y > 0 && !seen[c - tw] && data[(c - tw) * 4 + 3] >= 70) { seen[c - tw] = 1; stack.push(c - tw); }
    }
    comps.push({ area, x0, y0, x1, y1 });
  }
  if (!comps.length) return;
  const maxArea = Math.max(...comps.map((c) => c.area));
  /* النقط بس: أجزاء صغيرة، ومش الجزء اللي جوه حرف الكاف على الشمال */
  const dots = comps.filter((c) => c.area < maxArea * 0.2 && (c.x0 + c.x1) / 2 > tw * 0.15);
  if (!dots.length) return;

  /* مكان الكلمة بالظبط داخل السيكشن */
  const range = document.createRange();
  range.selectNodeContents(brandWord);
  const rr = range.getBoundingClientRect();
  const wr = brandWall.getBoundingClientRect();
  if (!rr.width || !rr.height) return;
  const sx = rr.width / tw;
  const yPad = (rr.height - th) / 2;

  brandDots = document.createElement("div");
  brandDots.className = "brand-dots";
  brandDots.style.left = (rr.left - wr.left).toFixed(1) + "px";
  brandDots.style.top = (rr.top - wr.top).toFixed(1) + "px";
  brandDots.style.width = rr.width.toFixed(1) + "px";
  brandDots.style.height = rr.height.toFixed(1) + "px";

  dots.sort((a, b) => a.x0 - b.x0);
  dots.forEach((d, i) => {
    const pad = Math.max(1.5, fs * 0.012);
    const x = d.x0 * sx - pad;
    const y = d.y0 + yPad - pad;
    const w = (d.x1 - d.x0 + 1) * sx + pad * 2;
    const h = d.y1 - d.y0 + 1 + pad * 2;
    const box = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;`;
    const cover = document.createElement("span");
    cover.className = "dot-cover";
    cover.style.cssText = box;
    const jump = document.createElement("span");
    jump.className = "dot-jump";
    jump.style.cssText = box;
    jump.style.setProperty("--i", i);
    jump.style.setProperty("--jump", (fs * 0.6).toFixed(1) + "px");
    brandDots.append(cover, jump);
  });
  brandWall.appendChild(brandDots);
  brandDots.classList.toggle("go", brandInView);
}

if (brandWall) {
  const brandObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        brandInView = en.isIntersecting;
        if (brandDots) brandDots.classList.toggle("go", brandInView);
      });
    },
    { threshold: 0.35 }
  );
  brandObs.observe(brandWall);
}

/* ---------- year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- boot ---------- */
buildRing();
renderFeteerToppings();
thumbs.forEach((el, k) => {
  if (selected.has(k)) {
    el.classList.add("on");
    el.setAttribute("aria-pressed", "true");
  }
});
priceEl.textContent = currentTotal();
extraEl.textContent = "+" + (currentTotal() - BASE_PRICE);
selCountEl.textContent = selected.size;
shownTotal = currentTotal();
layoutRing();
buildBrandDots();
rideLoop();
window.addEventListener("resize", () => {
  layoutRing();
  clearTimeout(dotsTimer);
  dotsTimer = setTimeout(buildBrandDots, 160);
});
if (window.ResizeObserver) {
  new ResizeObserver(layoutRing).observe(stage);
}
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    layoutRing();
    buildBrandDots();
  });
}
