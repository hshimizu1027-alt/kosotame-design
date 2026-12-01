/* =========================================================
   こそためデザイン 動きの設定
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var doc = document.documentElement;

  /* 年の表示 */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 文字を1文字ずつに分ける ---------- */
  function splitChars(el, startDelay, step) {
    var text = el.textContent;
    el.textContent = "";
    var chars = [];
    for (var i = 0; i < text.length; i++) {
      var span = document.createElement("span");
      span.className = "char";
      span.textContent = text[i];
      span.style.setProperty("--d", startDelay + i * step);
      el.appendChild(span);
      chars.push(span);
    }
    return chars;
  }

  // 見出し(メインビジュアル)は行ごとに少しずつ遅らせる
  var heroDelay = 0;
  document.querySelectorAll(".hero__title [data-split]").forEach(function (row) {
    var len = row.textContent.length;
    splitChars(row, heroDelay, 70);
    heroDelay += len * 70 + 120;
  });
  var openingLogo = document.querySelector(".opening__logo");
  if (openingLogo) splitChars(openingLogo, 0, 60);

  // 「こそためデザインについて」の文章は、読み進めると色が付く
  var statement = document.getElementById("statement");
  var statementChars = statement ? splitChars(statement, 0, 0) : [];

  /* ---------- 最初のあいさつ画面 ---------- */
  var opening = document.getElementById("opening");
  var heroRows = document.querySelectorAll(".hero__title [data-split]");
  function showHero() {
    heroRows.forEach(function (r) { r.classList.add("is-in"); });
  }
  var seen = false;
  try { seen = sessionStorage.getItem("kosotame-opening") === "1"; } catch (e) {}

  /* 相談のイメージ:AIの返事を1文字ずつ表示 */
  var chatAnswer = document.getElementById("chatAnswer");
  function typeAnswer() {
    if (!chatAnswer) return;
    var full = chatAnswer.getAttribute("data-text");
    if (reduceMotion) { chatAnswer.textContent = full; return; }
    var i = 0;
    chatAnswer.classList.add("is-typing");
    setTimeout(function step() {
      i++;
      chatAnswer.textContent = full.slice(0, i);
      if (i < full.length) setTimeout(step, 45);
      else setTimeout(function () { chatAnswer.classList.remove("is-typing"); }, 1200);
    }, 1800);
  }
  var heroShown = showHero;
  showHero = function () { heroShown(); typeAnswer(); };

  if (!opening || reduceMotion || seen) {
    if (opening) opening.classList.add("is-skip");
    showHero();
  } else {
    document.body.classList.add("is-locked");
    requestAnimationFrame(function () { openingLogo && openingLogo.classList.add("is-in"); });
    setTimeout(function () {
      opening.classList.add("is-done");
      document.body.classList.remove("is-locked");
      setTimeout(showHero, 350);
      try { sessionStorage.setItem("kosotame-opening", "1"); } catch (e) {}
    }, 1700);
  }

  /* ---------- 下に進むと、ふわっと表示 ---------- */
  // 同じ並びの要素は、少しずつ時間をずらす
  document.querySelectorAll(".worry__list, .reason__list, .faq__list, .bento").forEach(function (list) {
    list.querySelectorAll("[data-reveal]").forEach(function (el, i) {
      el.style.setProperty("--rd", i * 110);
    });
  });

  var revealTargets = document.querySelectorAll("[data-reveal], .mask-reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- メニュー(スマホ) ---------- */
  var header = document.getElementById("header");
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    header.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.querySelector(".visually-hidden").textContent = open ? "メニューを閉じる" : "メニューを開く";
    document.body.classList.toggle("is-locked", open);
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- SNSのリンク:アドレスが空のものは表示しない ---------- */
  document.querySelectorAll("[data-sns]").forEach(function (a) {
    var href = (a.getAttribute("href") || "").trim();
    if (!href || href === "#") a.parentElement.hidden = true;
  });
  var snsList = document.querySelector(".sns");
  if (snsList && !snsList.querySelector("li:not([hidden])")) snsList.hidden = true;

  /* ---------- LINEボタン(リンク準備中) ---------- */
  document.querySelectorAll("[data-line-placeholder]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); });
  });

  /* ---------- スクロールに合わせて動くもの ---------- */
  var progress = document.getElementById("progress");
  var flowTrack = document.getElementById("flowList");
  var flowFill = document.getElementById("flowFill");
  var lastY = window.scrollY;
  var ticking = false;

  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = doc.scrollHeight - vh;

    // 読んだ位置の線
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";

    // ヘッダー:下に進むと隠れ、上に戻ると出てくる
    if (header && !header.classList.contains("is-open")) {
      header.classList.toggle("is-scrolled", y > 40);
      header.classList.toggle("is-hidden", y > vh * 0.8 && y > lastY + 2);
      if (y < lastY - 2) header.classList.remove("is-hidden");
    }
    lastY = y;

    if (reduceMotion) return;

    // 文章に色が付いていく
    if (statementChars.length) {
      var r = statement.getBoundingClientRect();
      var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      var lit = Math.round(p * statementChars.length);
      for (var i = 0; i < statementChars.length; i++) {
        statementChars[i].classList.toggle("is-lit", i < lit);
      }
    }

    // 導入の流れ:線が伸びていく
    if (flowTrack && flowFill) {
      var fr = flowTrack.getBoundingClientRect();
      var fp = clamp((vh * 0.6 - fr.top) / fr.height, 0, 1);
      flowFill.style.transform = "scaleY(" + fp + ")";
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(function () { onScroll(); ticking = false; });
    }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- サービスのタイル:マウスの位置に光がついてくる ---------- */
  document.querySelectorAll(".tile").forEach(function (tile) {
    tile.addEventListener("pointermove", function (e) {
      var r = tile.getBoundingClientRect();
      tile.style.setProperty("--mx", (e.clientX - r.left) + "px");
      tile.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---------- マウスに付いてくる点・ボタンが少し引き寄せられる ---------- */
  if (finePointer && !reduceMotion) {
    var cursor = document.getElementById("cursor");
    var mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      cursor.classList.add("is-active");
    });
    document.addEventListener("mouseleave", function () { cursor.classList.remove("is-active"); });
    (function loop() {
      cx += (mx - cx) * 0.18;
      cy += (my - cy) * 0.18;
      cursor.style.transform = "translate(" + cx + "px," + cy + "px)";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button, summary").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("is-hover"); });
    });

    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var b = btn.getBoundingClientRect();
        var dx = e.clientX - (b.left + b.width / 2);
        var dy = e.clientY - (b.top + b.height / 2);
        btn.style.transform = "translate(" + dx * 0.18 + "px," + dy * 0.3 + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- メインビジュアルの、ゆらぐ細い線 ---------- */
  var canvas = document.getElementById("heroCanvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1;
    var pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    var running = true;
    var t = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) draw();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var lines = W < 768 ? 22 : 34;
      var step = W < 768 ? 10 : 12;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      for (var i = 0; i < lines; i++) {
        var k = i / (lines - 1);
        var base = H * (0.38 + k * 0.62);
        var accent = i % 7 === 3;
        ctx.beginPath();
        for (var x = -20; x <= W + 20; x += step) {
          var nx = x / W;
          var amp = (18 + 70 * nx) * (0.6 + k * 0.8);
          var y = base
            + Math.sin(nx * 3.1 + t * 0.6 + i * 0.22) * amp * 0.6
            + Math.sin(nx * 7.3 - t * 0.4 + i * 0.13) * amp * 0.25
            + Math.cos(nx * 1.7 + t * 0.25 - i * 0.05) * amp * 0.5;
          // マウスの近くで、線がそっとよける
          var dx = x - pointer.x;
          var dy = y - pointer.y;
          var d2 = dx * dx + dy * dy;
          y += (dy >= 0 ? 1 : -1) * 46 * Math.exp(-d2 / 16000);
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.lineWidth = accent ? 1.6 : 0.9;
        ctx.strokeStyle = accent
          ? "rgba(150,200,40," + (0.45 + k * 0.35) + ")"
          : "rgba(22,48,42," + (0.06 + k * 0.14) + ")";
        ctx.stroke();
      }
    }

    function frame() {
      if (!running) return;
      t += 0.006;
      draw();
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (pointer.x < -1000) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
    });
    canvas.parentElement.addEventListener("pointerleave", function () {
      pointer.tx = -9999; pointer.ty = -9999;
    });

    resize();
    if (!reduceMotion) {
      // 画面の外にあるときは止めて、電池を節約
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          var vis = entries[0].isIntersecting;
          if (vis && !running) { running = true; frame(); }
          if (!vis) running = false;
        }).observe(canvas);
      }
      frame();
    }
  }
})();
