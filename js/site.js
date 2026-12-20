// ===== ここだけ書きかえる =====
// App Store で配信が始まったら、アプリのページの URL を入れる（例："https://apps.apple.com/jp/app/id1234567890"）。
// 空のあいだは「もうすぐ配信」と出て、QRコードは出ない。
var APP_STORE_URL = "";
// ============================

var EN = document.documentElement.lang === "en";
var BASE = document.body.getAttribute("data-base") || "";

// 泡ときらきらを ヒーローに散らす
(function () {
  var fx = document.querySelector(".hero .fx"); if (!fx) return;
  for (var i = 0; i < 14; i++) {
    var b = document.createElement("span"); b.className = "bubble"; var s = 14 + Math.random() * 46;
    b.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (Math.random() * 100) + "%;animation-duration:" + (9 + Math.random() * 12) + "s;animation-delay:-" + (Math.random() * 20) + "s";
    fx.appendChild(b);
  }
  for (var j = 0; j < 10; j++) {
    var k = document.createElement("span"); k.className = "spark";
    k.style.cssText = "left:" + (Math.random() * 96) + "%;top:" + (8 + Math.random() * 80) + "%;animation-delay:-" + (Math.random() * 2.2) + "s;scale:" + (.6 + Math.random() * .9);
    fx.appendChild(k);
  }
})();

// スクロールで ぽよんと出てくる
function revealAll(root) {
  var els = (root || document).querySelectorAll(".reveal:not(.on)");
  if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("on"); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
  }, { threshold: .12 });
  els.forEach(function (e) { io.observe(e); });
}

// ===== ぷにっと音（その場で作る。ファイルはいらない） =====
var audio = null;
function puniSound(pitch) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    var t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine";
    var f = 520 * (pitch || 1);
    o.frequency.setValueAtTime(f * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(f * .55, t + .09);
    o.frequency.exponentialRampToValueAtTime(f * 1.1, t + .2);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.25, t + .015);
    g.gain.exponentialRampToValueAtTime(.0001, t + .28);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .3);
  } catch (e) {}
}

// ===== さわれる妖精さん =====
(function () {
  var box = document.querySelector("[data-touch]"); if (!box) return;
  var say = document.querySelector(".puni");
  var count = document.querySelector(".touch-count");
  var words = EN
    ? ["Squish!", "Boing!", "Hehe!", "Tickles!", "Puni puni", "Again!", "Squeeze!", "Wheee!"]
    : ["むにっ！", "ぽよん！", "えへへ", "くすぐったい", "ぷにぷに", "もっと〜", "ぎゅっ！", "ふわっ"];
  var n = 0, last = -1;
  function press(e) {
    if (e) e.preventDefault();
    box.classList.add("manual", "down");
    puniSound(.9 + Math.random() * .3);
    if (navigator.vibrate) navigator.vibrate(12);
  }
  function release() {
    if (!box.classList.contains("down")) return;
    box.classList.remove("down");
    box.classList.remove("boing"); void box.offsetWidth; box.classList.add("boing");
    n++;
    var i; do { i = Math.floor(Math.random() * words.length); } while (i === last && words.length > 1); last = i;
    var w = n % 10 === 0 ? (EN ? "✨ " + n + " squishes! ✨" : "✨ " + n + "回ぷにっ！ ✨") : words[i];
    if (say) { say.classList.add("manual"); say.textContent = w; say.classList.remove("show"); void say.offsetWidth; say.classList.add("show"); }
    if (count) count.textContent = n;
    burst(box, n % 10 === 0 ? 18 : 6);
  }
  box.addEventListener("pointerdown", press);
  box.addEventListener("focus", function () { var h = document.querySelector(".hero"); if (h) h.scrollLeft = 0; });
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  box.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { press(e); setTimeout(release, 140); } });
})();

// きらきらが はじける
function burst(el, num) {
  var r = el.getBoundingClientRect();
  for (var i = 0; i < num; i++) {
    var s = document.createElement("span"); s.className = "pop-spark";
    var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
    s.style.left = (r.left + r.width / 2) + "px"; s.style.top = (r.top + r.height * .45) + "px";
    s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
    s.style.background = ["#FFD45C", "#FF8FB1", "#8FD6F2", "#fff"][i % 4];
    document.body.appendChild(s);
    setTimeout(function (x) { return function () { x.remove(); }; }(s), 800);
  }
}

// ===== パンずかん =====
(function () {
  var grid = document.querySelector(".zukan-grid"); if (!grid || !window.BREADS) return;
  var card = document.querySelector(".zukan-card");
  var found = 0;
  window.BREADS.forEach(function (b, idx) {
    var cell = document.createElement("button");
    cell.type = "button";
    cell.className = "zk" + (b.open ? "" : " secret");
    cell.innerHTML = '<span class="no">No.' + String(idx + 1).padStart(2, "0") + '</span><img src="' + BASE + 'img/bread/' + b.id + '.png" alt="" loading="lazy"><span class="nm">' +
      (b.open ? (EN ? b.en : b.ja) : "？？？") + "</span>";
    if (b.open) found++;
    cell.addEventListener("click", function () {
      puniSound(b.open ? 1.2 : .7);
      cell.classList.remove("hop"); void cell.offsetWidth; cell.classList.add("hop");
      if (!card) return;
      if (b.open) {
        card.innerHTML = '<img src="' + BASE + 'img/bread/' + b.id + '.png" alt=""><div><b>' + (EN ? b.en : b.ja) + "</b><p>" + (EN ? b.te : b.tj) + "</p></div>";
      } else {
        card.innerHTML = '<img class="sil" src="' + BASE + 'img/bread/' + b.id + '.png" alt=""><div><b>？？？</b><p>' +
          (EN ? "A secret bread. Keep playing to discover it!" : "まだひみつのパン。遊んでいると、ひらめくかも…？") + "</p></div>";
      }
      card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop");
    });
    grid.appendChild(cell);
  });
  var c = document.querySelector(".zukan-count");
  if (c) c.textContent = window.BREADS.length;
})();

// ===== App Store ボタンと QR =====
(function () {
  var areas = document.querySelectorAll("[data-store]");
  if (!areas.length) return;
  areas.forEach(function (a) {
    if (!APP_STORE_URL) { a.classList.add("soon"); return; }
    a.classList.add("live");
    a.querySelectorAll("a.store-btn").forEach(function (x) { x.href = APP_STORE_URL; });
  });
  if (!APP_STORE_URL) return;
  var qrBox = document.querySelector(".qr");
  if (!qrBox) return;
  var s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js";
  s.onload = function () {
    var q = qrcode(0, "M"); q.addData(APP_STORE_URL); q.make();
    qrBox.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  };
  document.head.appendChild(s);
})();

revealAll();
