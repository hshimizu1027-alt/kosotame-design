/* =========================================================
   かんたん相談ナビ ・ 料金シミュレーター
   どちらも、この画面の中だけで計算します(どこにも送信しません)
   ========================================================= */
(function () {
  "use strict";

  /* ---------- サービスの一覧 ---------- */
  var SERVICES = {
    ai:   { en: "AI Support",   name: "AI活用サポート",                  text: "あなたの仕事に合わせて、AIの使いどころと「聞き方」を一緒に見つけます。まずはお一人で使えるようになるところから始めましょう。" },
    auto: { en: "Automation",   name: "業務効率化・自動化",              text: "予約の受付やお客さまへの連絡など、くり返しの作業をAIや便利な仕組みで自動にします。空いた時間を、本業に使えるようにします。" },
    sns:  { en: "SNS & Movie",  name: "SNS運用・AI動画制作",             text: "何を、どの順番で発信するかを一緒に考え、本業が忙しくても続けられる発信の形を、AI動画でつくります。" },
    web:  { en: "Website & Map", name: "ホームページ・Googleマップ集客", text: "強みが伝わるホームページづくりと、Googleマップの整備で、「松本 〇〇」と探す人に見つけてもらえるようにします。" },
    line: { en: "LINE",         name: "LINE公式アカウント・Lステップ構築運用", text: "予約やお問い合わせの窓口をLINEにまとめ、自動で届く案内の流れを組み立てます。" }
  };

  /* =========================================================
     かんたん相談ナビ
     ========================================================= */
  var QUESTIONS = [
    {
      q: "いまの状況に、いちばん近いのは?",
      choices: [
        { t: "AIが気になるけど、何から始めればいいか分からない", s: { ai: 3 } },
        { t: "本業で手いっぱい。AIで効率よくしたい", s: { auto: 2, ai: 1 } },
        { t: "予約や連絡を、AIで自動にしたい", s: { auto: 3, line: 1 } },
        { t: "お客さまを増やしたい・もっと知ってほしい", s: { sns: 1, web: 1, line: 1 } }
      ]
    },
    {
      q: "あなたのお仕事は、どれに近いですか?",
      choices: [
        { t: "ひとりで営むお店・個人の仕事", s: { ai: 1 } },
        { t: "2〜5人ほどのお店・事務所", s: { auto: 1 } },
        { t: "社員がいる会社", s: { web: 1, line: 1 } }
      ]
    },
    {
      q: "これから力を入れたいのは?",
      choices: [
        { t: "SNSや動画で発信したい", s: { sns: 3 } },
        { t: "検索やGoogleマップで見つけてもらいたい", s: { web: 3 } },
        { t: "海外のお客さまにも来てほしい", s: { ai: 2, web: 1 } },
        { t: "来てくれたお客さまと、LINEでつながりたい", s: { line: 3 } },
        { t: "発信より、まず手元の作業を整えたい", s: { auto: 2, ai: 1 } }
      ]
    },
    {
      q: "AIやパソコンの操作は、得意なほうですか?",
      choices: [
        { t: "まったく自信がない", s: { ai: 2 }, level: 0 },
        { t: "少しなら使える", s: { ai: 1 }, level: 1 },
        { t: "わりと使えるほう", s: { auto: 1 }, level: 2 }
      ]
    }
  ];

  var START = [
    ["AIに何をお願いできるのか、身近な例から一緒に確かめます", "あなたの仕事で「時間がかかっていること」を3つ書き出します", "その中の1つを、AIで試すところから始めます"],
    ["今の使い方を見せていただき、つまずいている所を整理します", "あなたの仕事に合った「聞き方の型」を作ります", "うまくいった使い方を、くり返し使える形に残します"],
    ["今の作業の流れを、一緒に書き出します", "AIや仕組みに任せられる所を見つけます", "小さく試して、効果があったものから広げます"]
  ];
  // 「海外のお客さまにも来てほしい」を選んだ人向けの、はじめの一歩
  var START_INBOUND = ["英語にしたい案内(メニュー・館内の案内・予約の返事など)を一緒に洗い出します", "AIで英語などの案内文を作り、伝わる表現になっているか一緒に確かめます", "よく使う文を、すぐ使える形にまとめておきます"];

  var navi = document.getElementById("navi");
  var stage = document.getElementById("naviStage");
  var countEl = document.getElementById("naviCount");
  var barEl = document.getElementById("naviBar");
  var answers = [];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function showQuestion(i) {
    stage.textContent = "";
    countEl.textContent = "質問 " + (i + 1) + " / " + QUESTIONS.length;
    barEl.style.width = (i / QUESTIONS.length * 100) + "%";

    var wrap = el("div");
    wrap.appendChild(el("p", "navi__q", QUESTIONS[i].q));
    var list = el("div", "navi__choices");
    QUESTIONS[i].choices.forEach(function (c, ci) {
      var b = el("button", "navi__choice");
      b.type = "button";
      b.appendChild(el("span", null, String.fromCharCode(65 + ci)));
      b.appendChild(document.createTextNode(c.t));
      if (answers[i] === ci) b.classList.add("is-picked");
      b.addEventListener("click", function () {
        answers[i] = ci;
        b.classList.add("is-picked");
        setTimeout(function () {
          if (i + 1 < QUESTIONS.length) showQuestion(i + 1);
          else showResult();
        }, 260);
      });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    if (i > 0) {
      var back = el("button", "navi__back", "ひとつ前に戻る");
      back.type = "button";
      back.addEventListener("click", function () { showQuestion(i - 1); });
      wrap.appendChild(back);
    }
    stage.appendChild(wrap);
  }

  function showResult() {
    var score = { ai: 0, auto: 0, sns: 0, web: 0, line: 0 };
    var level = 1;
    answers.forEach(function (ci, qi) {
      var c = QUESTIONS[qi].choices[ci];
      Object.keys(c.s).forEach(function (k) { score[k] += c.s[k]; });
      if (c.level != null) level = c.level;
    });
    // 同点のときは、この順番を優先する
    var order = ["ai", "auto", "sns", "web", "line"];
    var ranked = order.slice().sort(function (a, b) { return score[b] - score[a] || order.indexOf(a) - order.indexOf(b); });
    var main = SERVICES[ranked[0]];
    var sub = SERVICES[ranked[1]];
    var steps = ranked[0] === "auto" ? START[2] : START[Math.min(level, 1)];
    if (answers[2] === 2 && ranked[0] === "ai") steps = START_INBOUND;

    countEl.textContent = "診断の結果";
    barEl.style.width = "100%";
    stage.textContent = "";

    var wrap = el("div");
    wrap.appendChild(el("p", "result__label", "あなたに合いそうな相談"));

    var m = el("div", "result__main");
    m.appendChild(el("p", "result__en", main.en));
    m.appendChild(el("p", "result__title", main.name));
    m.appendChild(el("p", "result__text", main.text));
    wrap.appendChild(m);

    var s = el("div", "result__sub");
    s.appendChild(el("p", null, "あわせて相談すると、より進めやすいこと"));
    var sp = el("p");
    sp.appendChild(el("strong", null, sub.name));
    s.appendChild(sp);
    wrap.appendChild(s);

    var st = el("div", "result__steps");
    st.appendChild(el("p", null, "はじめの一歩(例)"));
    var ul = el("ul");
    steps.forEach(function (t) { ul.appendChild(el("li", null, t)); });
    st.appendChild(ul);
    wrap.appendChild(st);

    var act = el("div", "result__actions");
    var a = el("a", "btn btn--dark", "この内容で無料相談する");
    a.href = "#contact";
    act.appendChild(a);
    var again = el("button", "btn btn--ghost", "もう一度やる");
    again.type = "button";
    again.addEventListener("click", function () { answers = []; showQuestion(0); });
    act.appendChild(again);
    wrap.appendChild(act);

    stage.appendChild(wrap);
    if (navi.getBoundingClientRect().top < 0) navi.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  if (stage) showQuestion(0);

  /* =========================================================
     料金シミュレーター
     金額を変えるときは、下の MENU の price(円)を書きかえる。
       unit: "once"  … 1回の料金   unit: "month" … 毎月の料金
       from: true    … 「〜(から)」を付ける
       pick: "one"   … どれか1つを選ぶ(プラン)  pick: "any" … いくつでも選べる
     ========================================================= */
  var MENU = {
    ai: { pick: "one", note: "個人の方から、お店・社内での活用まで", items: [
      { name: "ライト", price: 9800, unit: "month", from: false },
      { name: "スタンダード", price: 29800, unit: "month", from: false },
      { name: "じっくり", price: 49800, unit: "month", from: false }
    ] },
    auto: { pick: "any", note: "予約や連絡など、くり返しの作業を自動に", items: [
      { name: "自動化のしくみづくり", price: 29800, unit: "once", from: true }
    ] },
    sns: { pick: "any", note: "AIショート動画と、SNSの運用代行", items: [
      { name: "AIショート動画(1本)", price: 9800, unit: "once", from: true },
      { name: "SNS運用代行", price: 99800, unit: "month", from: true }
    ] },
    web: { pick: "any", note: "ホームページ制作と、そのあとの保守", items: [
      { name: "ホームページ制作", price: 49800, unit: "once", from: true },
      { name: "保守・メンテナンス", price: 4980, unit: "month", from: false }
    ] },
    line: { pick: "any", note: "LINE公式アカウントの設定と運用代行", items: [
      { name: "LINE公式アカウントの設定", price: 49800, unit: "once", from: true },
      { name: "LINE運用代行", price: 49800, unit: "month", from: true }
    ] }
  };

  var form = document.getElementById("estimateForm");
  var listEl = document.getElementById("estimateList");
  var onceEl = document.getElementById("estimateOnce");
  var monthEl = document.getElementById("estimateMonth");
  var chosen = {}; // { ai: [1], web: [0, 1] } のように、選んだ項目の番号を入れる

  function yen(n) { return n.toLocaleString("ja-JP") + "円"; }
  function priceText(it) { return (it.unit === "month" ? "月 " : "") + yen(it.price) + (it.from ? "〜" : ""); }

  function renderSummary() {
    listEl.textContent = "";
    var once = 0, month = 0, onceFrom = false, monthFrom = false, count = 0;
    Object.keys(chosen).forEach(function (k) {
      chosen[k].forEach(function (i) {
        var it = MENU[k].items[i];
        count++;
        if (it.unit === "month") { month += it.price; monthFrom = monthFrom || it.from; }
        else { once += it.price; onceFrom = onceFrom || it.from; }
        var li = el("li");
        li.appendChild(el("span", null, (MENU[k].pick === "one" ? SERVICES[k].name + "(" + it.name + ")" : it.name)));
        li.appendChild(el("span", null, priceText(it)));
        listEl.appendChild(li);
      });
    });
    if (!count) listEl.appendChild(el("li", "estimate__empty", "左のサービスを選ぶと、ここに表示されます。"));
    function setTotal(target, text) {
      target.textContent = text || "―";
      if (text) target.appendChild(el("small", null, "(税込)"));
    }
    setTotal(onceEl, once ? yen(once) + (onceFrom ? "〜" : "") : "");
    setTotal(monthEl, month ? "月 " + yen(month) + (monthFrom ? "〜" : "") : "");
  }

  if (form) {
    Object.keys(SERVICES).forEach(function (k) {
      var m = MENU[k];
      var box = el("div", "est");
      var head = el("button", "est__head");
      head.type = "button";
      head.setAttribute("aria-pressed", "false");
      head.appendChild(el("span", "est__check"));
      var nm = el("span", "est__name", SERVICES[k].name);
      nm.appendChild(el("small", null, m.note));
      head.appendChild(nm);
      box.appendChild(head);

      var opts = el("div", "est__levels" + (m.items.length === 3 ? "" : " est__levels--list"));
      var optButtons = m.items.map(function (it, i) {
        var b = el("button", "est__level", it.name);
        b.type = "button";
        b.appendChild(el("small", null, priceText(it)));
        b.addEventListener("click", function () {
          var cur = chosen[k] || [];
          if (m.pick === "one") cur = [i];
          else if (cur.indexOf(i) >= 0) { if (cur.length > 1) cur = cur.filter(function (x) { return x !== i; }); }
          else cur = cur.concat([i]).sort();
          chosen[k] = cur;
          optButtons.forEach(function (x, xi) { x.classList.toggle("is-picked", cur.indexOf(xi) >= 0); });
          renderSummary();
        });
        opts.appendChild(b);
        return b;
      });
      box.appendChild(opts);

      head.addEventListener("click", function () {
        var on = !box.classList.contains("is-on");
        box.classList.toggle("is-on", on);
        head.setAttribute("aria-pressed", on ? "true" : "false");
        if (on) {
          chosen[k] = [0]; // はじめは1つ目の項目を選んだ状態にする
          optButtons.forEach(function (x, xi) { x.classList.toggle("is-picked", xi === 0); });
        } else {
          delete chosen[k];
        }
        renderSummary();
      });
      form.appendChild(box);
    });
    renderSummary();
  }
})();
