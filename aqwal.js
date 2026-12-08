/* مكتبتي — أقوال الآباء (aqwal.js)
   قسم مستقل بيتحمّل لوحده. البيانات في aqwal.json — إضافة قول = عنصر واحد في sayings. */
(function () {
  "use strict";

  var DATA = null, LOADING = null, VIEW = null;
  var FAV_KEY = "aqwal_favs";
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var state = { tab: "themes", theme: "all", saint: null, revealed: {}, info: null };
  var shareData = null;
  var STYLES = ["gold", "icon", "candle"];
  var STYLE_NAMES = { gold: "\u0630\u0647\u0628\u064a", icon: "\u0623\u064a\u0642\u0648\u0646\u0629", candle: "\u0643\u0646\u064a\u0633\u0629" };
  var shareStyle = "gold";

  var CSS = [
    ".sections-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 18px}",
    ".sec-card{display:flex;flex-direction:column;gap:2px;text-align:right;background:linear-gradient(135deg,#f8f2e6 0%,#f1f6f2 100%);border:1px solid #e6e0cf;border-radius:16px;padding:14px 16px;font:inherit;cursor:pointer;box-shadow:0 1px 2px rgba(29,38,34,.05);transition:transform .16s,box-shadow .16s}",
    ".sec-card:hover{transform:translateY(-2px);box-shadow:0 2px 6px rgba(29,38,34,.05),0 14px 28px -18px rgba(29,38,34,.22)}",
    ".sec-n{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:17px;font-weight:600;color:#1d2622}",
    ".sec-s{font-size:11.5px;color:#6c7a73}",
    "body.in-section .toolbar{display:none!important}",
    "body.in-section #homeView,body.in-section #authorView,body.in-section #bookView,body.in-section #chips,body.in-section #viewHead,body.in-section #empty,body.in-section #modes,body.in-section #sectionsRow{display:none!important}",
    ".aqwal{padding-bottom:18px}",
    ".q-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:6px 0 12px}",
    ".q-title{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:26px;font-weight:700;line-height:1.35}",
    ".q-sub{margin:6px 0 18px;color:#6c7a73;font-size:13.5px}",
    ".q-load{color:#6c7a73;font-size:14px;padding:24px 0}",
    ".q-empty{margin:0;padding:26px 10px;text-align:center;color:#6c7a73;font-size:13.5px;line-height:1.9}",
    ".q-back2{margin:0 0 14px}",
    ".q-stitle{margin:0 0 14px;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:21px;font-weight:700;color:#2f6f60}",
    ".q-feature{background:linear-gradient(160deg,#fbf7ee 0%,#f2f6f2 100%);border:1px solid #e8e2d3;border-radius:22px;padding:26px 20px 18px;margin:0 0 22px;box-shadow:0 2px 6px rgba(29,38,34,.05),0 14px 28px -18px rgba(29,38,34,.22);text-align:center}",
    ".lamp{width:15px;height:15px;flex:none;vertical-align:-2px;margin-inline-start:6px;stroke:currentColor;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;opacity:.8}",
    ".q-kicker{margin:0 0 14px;font-size:11.5px;color:#a08a5f;letter-spacing:.02em}",
    ".q-ftext{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:18px;line-height:2.05;color:#1d2622;font-weight:500}",
    ".q-ffoot{margin-top:20px;display:flex;flex-direction:column;align-items:center;gap:12px}",
    ".q-who{border:1px solid #dfd6c0;background:#fffdf7;color:#8a7444;font:inherit;font-size:13.5px;padding:9px 20px;border-radius:999px;cursor:pointer;transition:background .16s,color .16s,border-color .16s}",
    ".q-who:hover{border-color:#cfc0a0;color:#7a6537}",
    ".q-who.on{background:#e4efea;border-color:#cfe0d6;color:#2f6f60;font-weight:600}",
    ".q-src{margin:0;font-size:12.5px;color:#6c7a73}",
    ".q-facts{display:flex;gap:8px}",
    ".q-act{border:1px solid #e3e9e3;background:#fff;color:#6c7a73;width:38px;height:38px;border-radius:50%;font-size:15px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0;line-height:1;transition:color .15s,border-color .15s,background .15s}",
    ".q-act:hover{color:#2f6f60;border-color:#cfe0d6}",
    ".q-act.on{color:#b0472f;border-color:#f0d9cf;background:#fdf1ec}",
    ".q-tabs{display:flex;gap:2px;background:#e9efea;padding:3px;border-radius:12px;margin:0 0 16px}",
    ".q-tab{flex:1;border:0;background:transparent;color:#6c7a73;font:inherit;font-size:13px;font-weight:500;padding:8px 6px;border-radius:9px;cursor:pointer}",
    ".q-tab.on{background:#fff;color:#1d2622;box-shadow:0 1px 2px rgba(29,38,34,.05)}",
    ".q-chips{margin:0 -18px 14px;padding:6px 18px 2px;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}",
    ".q-chips::-webkit-scrollbar{display:none}",
    ".q-chip{flex:none;border:1px solid #e3e9e3;background:#fff;color:#6c7a73;font:inherit;font-size:13px;font-weight:500;padding:7px 14px;border-radius:999px;cursor:pointer;white-space:nowrap}",
    ".q-chip.on{background:#2f6f60;border-color:#2f6f60;color:#fff}",
    ".q-list{display:flex;flex-direction:column;gap:12px}",
    ".q-card{background:#fff;border:1px solid #e3e9e3;border-radius:18px;padding:16px 16px 12px;box-shadow:0 1px 2px rgba(29,38,34,.05)}",
    ".q-text{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:16px;line-height:1.95;color:#1d2622}",
    ".q-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}",
    ".q-by{display:flex;flex-direction:column;gap:2px;min-width:0}",
    ".q-name{font-size:13px;color:#2f6f60;font-weight:600}",
    ".q-theme{font-size:11.5px;color:#6c7a73}",
    ".q-saints{display:flex;flex-direction:column;gap:8px}",
    ".q-saint{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:right;background:#fff;border:1px solid #e3e9e3;border-radius:14px;padding:14px 16px;font:inherit;cursor:pointer;box-shadow:0 1px 2px rgba(29,38,34,.05)}",
    ".q-saint:hover{border-color:#d8e2db}",
    ".q-saint .n{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:16px;font-weight:600;color:#1d2622}",
    ".q-saint-hero{position:relative;margin:0 0 16px;border-radius:18px;overflow:hidden;border:1px solid #e6e0cf;background:#f6efe0}",
    ".q-saint-hero .ph{display:block;width:100%;height:190px;object-fit:cover;object-position:center 50%;opacity:.42;filter:saturate(.92)}",
    ".q-saint-hero .tt{position:absolute;inset:auto 0 0 0;padding:14px 16px 10px;background:linear-gradient(to top,rgba(250,246,236,.96),rgba(250,246,236,.72) 26%,rgba(250,246,236,0) 56%)}",
    ".q-saint-hero .tt h3{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:20px;font-weight:700;color:#1d2622}",
    ".q-lit{margin-top:26px;background:linear-gradient(160deg,#f3f7f3,#faf6ee);border:1px solid #e3e9e3;border-radius:18px;padding:18px}",
    ".q-lit h3{margin:0 0 8px;font-size:13px;font-weight:600;color:#6c7a73}",
    ".q-lit p{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:15px;line-height:1.95;color:#1d2622}",
    ".q-info{margin-top:26px}",
    ".q-info-h{margin:0 0 10px;font-size:13px;font-weight:600;color:#6c7a73}",
    ".q-info-card{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:right;background:linear-gradient(135deg,#f8f2e6 0%,#f1f6f2 100%);border:1px solid #e6e0cf;border-radius:16px;padding:14px 16px;font:inherit;cursor:pointer;margin:0 0 8px}",
    ".q-info-t{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:15.5px;font-weight:600;color:#1d2622}",
    ".q-info-s{flex:none;font-size:11.5px;color:#2f6f60;background:#e4efea;border-radius:999px;padding:3px 10px}",
    ".q-read{background:#fff;border:1px solid #e3e9e3;border-radius:18px;padding:18px 16px}",
    ".q-read p{margin:0 0 12px;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:16px;line-height:2.05;color:#1d2622;white-space:pre-wrap;word-break:break-word}",
    ".q-share{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px}",
    ".q-share-back{position:absolute;inset:0;background:rgba(23,32,28,.45)}",
    ".q-share-card{position:relative;background:#fff;border-radius:20px;padding:14px;max-width:400px;width:100%;text-align:center;box-shadow:0 2px 6px rgba(29,38,34,.05),0 14px 28px -18px rgba(29,38,34,.22)}",
    ".q-share-x{position:absolute;top:6px;left:6px;border:0;background:#eef2ef;color:#6c7a73;width:30px;height:30px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer;z-index:2}",
    ".q-share-img{width:100%;height:auto;border-radius:14px;display:block}",
    ".q-share-acts{display:flex;gap:10px;justify-content:center;margin-top:12px}",
    ".q-share-acts button{border-radius:12px;padding:10px 18px;font:inherit;font-size:13.5px;cursor:pointer}",
    ".q-share-do{border:0;background:#2f6f60;color:#fff}",
    ".q-share-save{border:1px solid #e3e9e3;background:#fff;color:#1d2622}",
    ".q-styles{display:flex;gap:8px;justify-content:center;margin:2px 0 10px}",
    ".q-style{border:1px solid #e3e9e3;background:#fff;color:#6c7a73;font:inherit;font-size:12.5px;padding:6px 14px;border-radius:999px;cursor:pointer}",
    ".q-style.on{background:#2f6f60;border-color:#2f6f60;color:#fff}"
  ].join("");

  function $(id) { return document.getElementById(id); }
  var LAMP = "<svg class=\"lamp\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3.6 14.2c0-2.7 3.8-4.9 8.4-4.9s8.4 2.2 8.4 4.9-3.8 4.9-8.4 4.9-8.4-2.2-8.4-4.9z\"/><path d=\"M20.4 13.2l2.2-1.4\"/><path d=\"M12 7.4c1.3-1.4 1.3-2.9 0-4.2-1.3 1.3-1.3 2.8 0 4.2z\"/><path d=\"M3.6 14.4c-1.3.5-1.9 1.5-1.9 2.5\"/></svg>";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!m) return iso || "";
    return toAr(+m[3]) + " " + MONTHS[+m[2] - 1] + " " + toAr(m[1]);
  }

  function favs() {
    try { var a = JSON.parse(localStorage.getItem(FAV_KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function setFavs(a) { try { localStorage.setItem(FAV_KEY, JSON.stringify(a)); } catch (e) {} }
  function isFav(id) { return favs().indexOf(id) !== -1; }
  function toggleFav(id) {
    var a = favs(), i = a.indexOf(id);
    if (i === -1) a.push(id); else a.splice(i, 1);
    setFavs(a);
    render();
  }

  function sayings() {
    var list = (DATA && DATA.sayings) || [];
    return list.slice().sort(function (a, b) {
      var da = a.date || "", db = b.date || "";
      if (da !== db) return da < db ? 1 : -1;
      return 0;
    });
  }
  function featured() { return sayings()[0] || null; }
  function byId(id) { return sayings().filter(function (s) { return s.id === id; })[0] || null; }
  function saint(id) {
    var a = (DATA && DATA.saints) || [];
    return a.filter(function (s) { return s.id === id; })[0] || null;
  }
  function saintName(s) { var st = saint(s.saintId); return st ? st.name : ""; }
  function themeLabel(id) {
    var a = (DATA && DATA.themes) || [];
    var t = a.filter(function (x) { return x.id === id; })[0];
    return t ? t.label : "";
  }
  function attribution(s) { return (s.emoji ? s.emoji + " " : "") + saintName(s); }

  function actsHTML(s) {
    var fav = isFav(s.id);
    return '<div class="q-facts">' +
      '<button class="q-act' + (fav ? " on" : "") + '" type="button" data-fav="' + esc(s.id) + '" aria-label="حفظ في مفضلتي" aria-pressed="' + (fav ? "true" : "false") + '">' + (fav ? "♥" : "♡") + "</button>" +
      '<button class="q-act" type="button" data-share="' + esc(s.id) + '" aria-label="مشاركة القول">↗</button>' +
    "</div>";
  }

  function featureHTML(s) {
    if (!s) return "";
    var rev = !!state.revealed[s.id];
    return '<section class="q-feature">' +
      '<p class="q-kicker">قول اليوم</p>' +
      '<p class="q-ftext">' + esc(s.text) + "</p>" +
      '<div class="q-ffoot">' +
        '<button class="q-who' + (rev ? " on" : "") + '" type="button" data-reveal="' + esc(s.id) + '" aria-expanded="' + (rev ? "true" : "false") + '">' +
          (rev ? LAMP + esc(attribution(s)) : "مين قالها؟") +
        "</button>" +
        (rev && s.source ? '<p class="q-src">' + esc(s.source) + "</p>" : "") +
        actsHTML(s) +
      "</div>" +
    "</section>";
  }

  function cardHTML(s) {
    var th = themeLabel(s.theme);
    return '<article class="q-card">' +
      '<p class="q-text">' + esc(s.text) + "</p>" +
      '<div class="q-foot">' +
        '<div class="q-by">' +
          '<span class="q-name">' + LAMP + esc(attribution(s)) + "</span>" +
          (th ? '<span class="q-theme">' + esc(th) + "</span>" : "") +
        "</div>" + actsHTML(s) +
      "</div>" +
    "</article>";
  }

  function themesHTML() {
    var list = sayings();
    if (!list.length) return '<p class="q-empty">لسه مفيش أقوال.</p>';
    var counts = {};
    list.forEach(function (s) { if (s.theme) counts[s.theme] = (counts[s.theme] || 0) + 1; });
    var chips = '<button class="q-chip' + (state.theme === "all" ? " on" : "") + '" type="button" data-theme="all">الكل</button>';
    ((DATA && DATA.themes) || []).forEach(function (t) {
      if (!counts[t.id]) return;
      chips += '<button class="q-chip' + (state.theme === t.id ? " on" : "") + '" type="button" data-theme="' + esc(t.id) + '">' + esc(t.label) + "</button>";
    });
    var shown = list.filter(function (s) { return state.theme === "all" || s.theme === state.theme; });
    return '<div class="q-chips">' + chips + "</div><div class=\"q-list\">" + shown.map(cardHTML).join("") + "</div>";
  }

  function saintsHTML() {
    if (state.saint) {
      var st = saint(state.saint);
      var mine = sayings().filter(function (s) { return s.saintId === state.saint; });
      var head = (st && st.img)
        ? '<div class="q-saint-hero"><img class="ph" alt="" src="' + esc(st.img) + '"><div class="tt"><h3>' + LAMP + esc(st.name) + "</h3></div></div>"
        : '<h3 class="q-stitle">' + LAMP + esc(st ? st.name : "") + "</h3>";
      return '<button class="backbtn q-back2" type="button" data-saints-back><span aria-hidden="true">→</span> كل القديسين</button>' +
        head +
        (mine.length ? '<div class="q-list">' + mine.map(cardHTML).join("") + "</div>" : '<p class="q-empty">لسه مفيش أقوال.</p>');
    }
    var ids = [], seen = {};
    sayings().forEach(function (s) {
      if (!s.saintId || seen[s.saintId]) return;
      seen[s.saintId] = 1;
      ids.push(s.saintId);
    });
    if (!ids.length) return '<p class="q-empty">لسه مفيش أقوال.</p>';
    return '<div class="q-saints">' + ids.map(function (id) {
      var st = saint(id);
      return '<button class="q-saint" type="button" data-saint="' + esc(id) + '"><span class="n">' + LAMP + esc(st ? st.name : "") + "</span></button>";
    }).join("") + "</div>";
  }

  function favsHTML() {
    var list = favs().map(byId).filter(Boolean);
    if (!list.length) return '<p class="q-empty">لسه مفيش أقوال في مفضلتك.<br>دوس ♡ على أي قول تحبه.</p>';
    return '<div class="q-list">' + list.map(cardHTML).join("") + "</div>";
  }

  function infoHTML() {
    var list = (DATA && DATA.info) || [];
    if (!list.length) return "";
    return '<section class="q-info"><h3 class="q-info-h">\u0645\u0639\u0644\u0648\u0645\u0627\u062a</h3>' +
      list.map(function (x) {
        return '<button class="q-info-card" type="button" data-info="' + esc(x.id) + '">' +
          '<span class="q-info-t">' + esc(x.title || "") + "</span>" +
          (x.subtype ? '<span class="q-info-s">' + esc(x.subtype) + "</span>" : "") +
        "</button>";
      }).join("") + "</section>";
  }

  function infoReadHTML() {
    var list = (DATA && DATA.info) || [];
    var x = list.filter(function (i) { return i.id === state.info; })[0];
    if (!x) return infoHTML();
    var body = String(x.text || "").split("\n").map(function (l) {
      return l.trim() ? "<p>" + esc(l) + "</p>" : "";
    }).join("");
    return '<button class="backbtn q-back2" type="button" data-info-back><span aria-hidden="true">\u2192</span> \u0645\u0639\u0644\u0648\u0645\u0627\u062a</button>' +
      '<h3 class="q-stitle">' + esc(x.title || "") + "</h3>" +
      (x.subtype ? '<p class="q-sub" style="margin:0 0 14px">' + esc(x.subtype) + "</p>" : "") +
      '<article class="q-read">' + body + "</article>";
  }

  function render() {
    if (!VIEW) return;
    if (!DATA) { VIEW.innerHTML = '<p class="q-load">بيتم التحميل…</p>'; return; }
    var tabs = [["themes", "بالمواضيع"], ["saints", "بالقديسين"], ["favs", "مفضلتي"]];
    VIEW.innerHTML =
      '<div class="q-head"><button class="backbtn" type="button" data-aq-back><span aria-hidden="true">→</span> رجوع</button></div>' +
      '<h2 class="q-title">أقوال الآباء</h2>' +
      '<p class="q-sub">كلمة من الآباء كل يوم</p>' +
      featureHTML(featured()) +
      '<nav class="q-tabs" role="tablist">' +
        tabs.map(function (t) {
          var on = state.tab === t[0];
          return '<button class="q-tab' + (on ? " on" : "") + '" type="button" role="tab" aria-selected="' + on + '" data-tab="' + t[0] + '">' + t[1] + "</button>";
        }).join("") +
      "</nav>" +
      '<div class="q-body">' +
        (state.tab === "themes" ? themesHTML() : state.tab === "saints" ? saintsHTML() : favsHTML()) +
      "</div>";
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text || "").split(/\s+/).filter(Boolean);
    var lines = [], line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawGold(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#fdfaf1"); g.addColorStop(.45, "#f7eed6"); g.addColorStop(1, "#efe1bd");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * .5, H * .26, 40, W * .5, H * .26, W * .9);
    rg.addColorStop(0, "rgba(255,255,255,.9)"); rg.addColorStop(.5, "rgba(255,246,218,.35)"); rg.addColorStop(1, "rgba(190,150,70,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, W - 104, H - 104);
    ctx.strokeStyle = "rgba(176,138,60,.5)"; ctx.lineWidth = 1.6;
    ctx.strokeRect(74, 74, W - 148, H - 148);
    var corners = [[52, 52, 1, 1], [W - 52, 52, -1, 1], [52, H - 52, 1, -1], [W - 52, H - 52, -1, -1]];
    for (var i = 0; i < corners.length; i++) {
      var x = corners[i][0], y = corners[i][1], dx = corners[i][2], dy = corners[i][3];
      ctx.strokeStyle = "#c9a45c"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + dx * 8, y + dy * 76);
      ctx.quadraticCurveTo(x + dx * 8, y + dy * 8, x + dx * 76, y + dy * 8);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x + dx * 44, y + dy * 44, 4, 0, Math.PI * 2);
      ctx.fillStyle = "#c9a45c"; ctx.fill();
    }
  }

  function drawIcon(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#3b2d1e"); g.addColorStop(.5, "#2a1f15"); g.addColorStop(1, "#1c1510");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * .24, H * .42, 30, W * .24, H * .42, W * .6);
    rg.addColorStop(0, "rgba(201,164,92,.32)"); rg.addColorStop(1, "rgba(201,164,92,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var ax = 92, aw = 296, ay = 200, ah = H - 400;
    ctx.strokeStyle = "rgba(201,164,92,.7)"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ax, ay + ah);
    ctx.lineTo(ax, ay + aw / 2);
    ctx.quadraticCurveTo(ax, ay, ax + aw / 2, ay);
    ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + aw / 2);
    ctx.lineTo(ax + aw, ay + ah);
    ctx.stroke();
    ctx.strokeStyle = "rgba(201,164,92,.28)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax + 30, ay + ah - 30);
    ctx.lineTo(ax + 30, ay + aw / 2);
    ctx.quadraticCurveTo(ax + 30, ay + 30, ax + aw / 2, ay + 30);
    ctx.quadraticCurveTo(ax + aw - 30, ay + 30, ax + aw - 30, ay + aw / 2);
    ctx.lineTo(ax + aw - 30, ay + ah - 30);
    ctx.stroke();
  }

  function drawCandle(ctx, W, H) {
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#2b2c34"); g.addColorStop(.45, "#232028"); g.addColorStop(1, "#15141a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * .5, H * .88, 40, W * .5, H * .88, W * .85);
    rg.addColorStop(0, "rgba(242,185,94,.42)"); rg.addColorStop(.5, "rgba(226,160,70,.15)"); rg.addColorStop(1, "rgba(226,160,70,0)");
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var arches = [86, W - 86 - 250];
    for (var a = 0; a < arches.length; a++) {
      var ax = arches[a], aw = 250, ay = 140, ah = H - 250;
      ctx.strokeStyle = "rgba(226,196,140,.26)"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax, ay + ah);
      ctx.lineTo(ax, ay + aw / 2);
      ctx.quadraticCurveTo(ax, ay, ax + aw / 2, ay);
      ctx.quadraticCurveTo(ax + aw, ay, ax + aw, ay + aw / 2);
      ctx.lineTo(ax + aw, ay + ah);
      ctx.stroke();
    }
    for (var i = 0; i < 9; i++) {
      var cx2 = 118 + i * 108, cy2 = H - 150 - (i % 3) * 24;
      var fg = ctx.createRadialGradient(cx2, cy2, 1, cx2, cy2, 28);
      fg.addColorStop(0, "rgba(255,228,164,.95)"); fg.addColorStop(1, "rgba(255,200,110,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.arc(cx2, cy2, 28, 0, Math.PI * 2); ctx.fill();
    }
  }

  function compose(s, style) {
    style = style || shareStyle;
    return new Promise(function (resolve, reject) {
      var W = 1080, H = 1350;
      var c = document.createElement("canvas");
      c.width = W; c.height = H;
      var ctx = c.getContext("2d");
      if (!ctx) { reject(new Error("canvas")); return; }
      function paint() {
        if (style === "icon") drawIcon(ctx, W, H);
        else if (style === "candle") drawCandle(ctx, W, H);
        else drawGold(ctx, W, H);
        var ink = style === "icon" ? "#f6edda" : style === "candle" ? "#f6d79b" : "#6b4f18";
        var nameInk = style === "icon" ? "#d8b56d" : style === "candle" ? "#e2bb79" : "#a9843c";
        var maxW = style === "icon" ? W - 470 : W - 240;
        var cx = style === "icon" ? W - 92 : W / 2;
        if ("direction" in ctx) ctx.direction = "rtl";
        if (style === "icon") {
          ctx.textAlign = "right";
          ctx.font = '700 170px Georgia, "Times New Roman", serif';
          ctx.fillStyle = "rgba(216,181,109,.8)";
          ctx.fillText("\u201D", W - 92, 300);
        }
        ctx.textAlign = style === "icon" ? "right" : "center";
        ctx.font = '500 56px "Noto Naskh Arabic", "IBM Plex Sans Arabic", serif';
        var lines = wrapLines(ctx, s.text, maxW);
        var lh = 94;
        var blockH = lines.length * lh + 200;
        var y = Math.max(330, (H - blockH) / 2 + 80);
        ctx.fillStyle = ink;
        for (var i = 0; i < lines.length; i++) { ctx.fillText(lines[i], cx, y); y += lh; }
        y += 8;
        var dx = style === "icon" ? cx - 150 : cx - 66;
        ctx.strokeStyle = style === "icon" ? "rgba(216,181,109,.55)" : "rgba(169,132,60,.5)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx + 120, y); ctx.stroke();
        ctx.save(); ctx.translate(dx + 148, y); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = nameInk; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
        y += 76;
        ctx.fillStyle = nameInk;
        ctx.font = '600 40px "IBM Plex Sans Arabic", "Noto Naskh Arabic", sans-serif';
        ctx.fillText(attribution(s), cx, y);
        try { resolve(c.toDataURL("image/png")); } catch (e) { reject(e); }
      }
      var ready = (document.fonts && document.fonts.load)
        ? document.fonts.load('500 56px "Noto Naskh Arabic"').catch(function () {})
        : Promise.resolve();
      ready.then(paint);
    });
  }

  function dataUrlBlob(u) {
    var i = u.indexOf(","), head = u.slice(0, i), b64 = u.slice(i + 1);
    var mime = (head.match(/:(.*?);/) || [])[1] || "image/png";
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
    return new Blob([arr], { type: mime });
  }
  function saveImage() {
    if (!shareData) return;
    var a = document.createElement("a");
    a.href = shareData.dataUrl; a.download = "qawl.png";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function doShare() {
    if (!shareData) return;
    var file = null;
    try { file = new File([dataUrlBlob(shareData.dataUrl)], "qawl.png", { type: "image/png" }); } catch (e) { file = null; }
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      navigator.share({ files: [file], text: shareData.text }).catch(function () {});
      return;
    }
    saveImage();
  }
  function closeShare() {
    var el = $("qShare");
    if (el) el.remove();
    document.body.style.overflow = "";
    shareData = null;
  }
  function showShare(s, dataUrl) {
    closeShare();
    var chips = STYLES.map(function (st) {
      return '<button class="q-style' + (st === shareStyle ? " on" : "") + '" type="button" data-style="' + st + '">' +
        STYLE_NAMES[st] + "</button>";
    }).join("");
    var w = document.createElement("div");
    w.className = "q-share"; w.id = "qShare";
    w.innerHTML = '<div class="q-share-back" data-share-close></div>' +
      '<div class="q-share-card">' +
        '<button class="q-share-x" type="button" data-share-close aria-label="إغلاق">&times;</button>' +
        '<div class="q-styles">' + chips + "</div>" +
        '<img class="q-share-img" alt="" src="' + dataUrl + '">' +
        '<div class="q-share-acts">' +
          '<button class="q-share-do" type="button" data-share-do>مشاركة</button>' +
          '<button class="q-share-save" type="button" data-share-save>حفظ الصورة</button>' +
        "</div>" +
      "</div>";
    document.body.appendChild(w);
    document.body.style.overflow = "hidden";
    shareData = { id: s.id, dataUrl: dataUrl, text: s.text };
  }
  function setStyle(st) {
    if (!shareData || STYLES.indexOf(st) === -1) return;
    var s = byId(shareData.id);
    if (!s) return;
    shareStyle = st;
    compose(s, st).then(function (u) { showShare(s, u); }).catch(function () {});
  }

  function share(id) {
    var s = byId(id);
    if (!s) return;
    compose(s).then(function (url) { showShare(s, url); }).catch(function () {
      if (navigator.share) navigator.share({ text: s.text + "\n" + attribution(s) }).catch(function () {});
    });
  }

  function onClick(e) {
    var t;
    if (e.target.closest("[data-aq-back]")) { close(); return; }
    if (e.target.closest("[data-saints-back]")) { state.saint = null; render(); return; }
    if (e.target.closest("[data-info-back]")) { state.info = null; render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-info]"))) { state.info = t.getAttribute("data-info"); render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-tab]"))) { state.tab = t.getAttribute("data-tab"); state.saint = null; render(); return; }
    if ((t = e.target.closest("[data-theme]"))) { state.theme = t.getAttribute("data-theme"); render(); return; }
    if ((t = e.target.closest("[data-saint]"))) { state.saint = t.getAttribute("data-saint"); render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-reveal]"))) { var id = t.getAttribute("data-reveal"); state.revealed[id] = !state.revealed[id]; render(); return; }
    if ((t = e.target.closest("[data-fav]"))) { toggleFav(t.getAttribute("data-fav")); return; }
    if ((t = e.target.closest("[data-share]"))) { share(t.getAttribute("data-share")); return; }
    if ((t = e.target.closest("[data-style]"))) { setStyle(t.getAttribute("data-style")); return; }
    if (e.target.closest("[data-share-close]")) { closeShare(); return; }
    if (e.target.closest("[data-share-do]")) { doShare(); return; }
    if (e.target.closest("[data-share-save]")) { saveImage(); return; }
  }

  function injectCSS() {
    if ($("aqwalCSS")) return;
    var s = document.createElement("style");
    s.id = "aqwalCSS"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function mount() {
    if (!VIEW) {
      var host = document.querySelector("main.wrap") || document.querySelector("main") || document.body;
      var sec = document.createElement("section");
      sec.id = "aqwalView"; sec.className = "aqwal";
      sec.setAttribute("aria-label", "أقوال الآباء");
      sec.hidden = true;
      host.appendChild(sec);
      VIEW = sec;
      VIEW.addEventListener("click", onClick);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && $("qShare")) closeShare();
      });
    }
    var modes = $("modes");
    if (modes && !document.querySelector('[data-sec="aqwal"]')) {
      var row = $("sectionsRow");
      if (!row) {
        row = document.createElement("div");
        row.id = "sectionsRow"; row.className = "sections-row";
        modes.parentNode.insertBefore(row, modes.nextSibling);
      }
      var b = document.createElement("button");
      b.type = "button"; b.className = "sec-card"; b.setAttribute("data-sec", "aqwal");
      b.innerHTML = '<span class="sec-n">أقوال الآباء</span><span class="sec-s">كلمة من الآباء كل يوم</span>';
      b.addEventListener("click", open);
      row.appendChild(b);
    }
    if (!DVIEW) {
      var host2 = document.querySelector("main.wrap") || document.querySelector("main") || document.body;
      var sec2 = document.createElement("section");
      sec2.id = "dorarView"; sec2.className = "aqwal";
      sec2.setAttribute("aria-label", DORAR_NAME);
      sec2.hidden = true;
      host2.appendChild(sec2);
      DVIEW = sec2;
      DVIEW.addEventListener("click", function (e) {
        var t;
        if (e.target.closest("[data-dorar-close]")) { closeDorar(); return; }
        if (e.target.closest("[data-dorar-back]")) { dstate.id = null; renderDorar(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
        if ((t = e.target.closest("[data-dorar]"))) { dstate.id = t.getAttribute("data-dorar"); renderDorar(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
      });
    }
    if (row && !row.querySelector('[data-sec="dorar"]')) {
      var b3 = document.createElement("button");
      b3.type = "button"; b3.className = "sec-card"; b3.setAttribute("data-sec", "dorar");
      b3.style.gridColumn = "1 / -1";
      b3.innerHTML = '<span class="sec-n">' + esc(DORAR_NAME) + '</span><span class="sec-s">\u0643\u0644\u0645\u0627\u062a \u0648\u0645\u0639\u0627\u0646\u064a \u0645\u0646 \u0627\u0644\u0622\u0628\u0627\u0621</span>';
      b3.addEventListener("click", openDorar);
      row.appendChild(b3);
    }
  }

  function open() {
    if (window.WAAZ && window.WAAZ.isOpen && window.WAAZ.isOpen()) window.WAAZ.close();
    if (DVIEW && !DVIEW.hidden) closeDorar();
    mount();
    document.body.classList.add("in-section");
    VIEW.hidden = false;
    render();
    if (!DATA) load().then(function () { if (VIEW && !VIEW.hidden) render(); });
    if (location.hash !== "#aqwal") { try { history.replaceState(null, "", "#aqwal"); } catch (e) {} }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function close() {
    document.body.classList.remove("in-section");
    if (VIEW) VIEW.hidden = true;
    closeShare();
    if (location.hash === "#aqwal") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function load() {
    if (LOADING) return LOADING;
    LOADING = fetch("aqwal.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("aqwal " + r.status); return r.json(); })
      .then(function (d) { DATA = d || {}; })
      .catch(function () { DATA = { themes: [], saints: [], sayings: [], liturgical: [] }; });
    return LOADING;
  }

  /* ===== دُرر: قسم مستقل ===== */
  var DORAR_NAME = "\u0645\u0639\u0644\u0648\u0645\u0629 \u0641\u064a \u062b\u0627\u0646\u064a\u0629";
  var DVIEW = null;
  var dstate = { id: null };
  var _dorarTitle = "";

  function dorarItems() { return (DATA && DATA.info) || []; }

  function dorarListHTML() {
    var list = dorarItems();
    if (!list.length) return '<p class="q-empty">\u0644\u0633\u0647 \u0645\u0641\u064a\u0634.</p>';
    return list.map(function (x) {
      return '<button class="q-info-card" type="button" data-dorar="' + esc(x.id) + '">' +
        '<span class="q-info-t">' + esc(x.title || "") + "</span>" +
        (x.subtype ? '<span class="q-info-s">' + esc(x.subtype) + "</span>" : "") +
      "</button>";
    }).join("");
  }

  function dorarReadHTML() {
    var x = dorarItems().filter(function (i) { return i.id === dstate.id; })[0];
    if (!x) return dorarListHTML();
    var body = String(x.text || "").split("\n").map(function (l) {
      return l.trim() ? "<p>" + esc(l).replace(/\*([^*\n]+)\*/g, "<strong>$1</strong>") + "</p>" : "";
    }).join("");
    return '<button class="backbtn q-back2" type="button" data-dorar-back><span aria-hidden="true">\u2192</span> ' + esc(DORAR_NAME) + "</button>" +
      '<h3 class="q-stitle">' + esc(x.title || "") + "</h3>" +
      (x.subtype ? '<p class="q-sub" style="margin:0 0 14px">' + esc(x.subtype) + "</p>" : "") +
      '<article class="q-read">' + body + "</article>";
  }

  function renderDorar() {
    if (!DVIEW) return;
    if (!DATA) { DVIEW.innerHTML = '<p class="q-load">\u0628\u064a\u062a\u0645 \u0627\u0644\u062a\u062d\u0645\u064a\u0644\u2026</p>'; return; }
    DVIEW.innerHTML = '<div class="q-head"><button class="backbtn" type="button" data-dorar-close><span aria-hidden="true">\u2192</span> \u0631\u062c\u0648\u0639</button></div>' +
      (dstate.id ? "" : '<h2 class="q-title">' + esc(DORAR_NAME) + '</h2><p class="q-sub">\u0643\u0644\u0645\u0627\u062a \u0648\u0645\u0639\u0627\u0646\u064a \u0645\u0646 \u0627\u0644\u0622\u0628\u0627\u0621</p>') +
      dorarReadHTML();
  }

  function openDorar() {
    if (window.WAAZ && window.WAAZ.isOpen && window.WAAZ.isOpen()) window.WAAZ.close();
    if (VIEW && !VIEW.hidden) close();
    mount();
    if (!DVIEW) return;
    document.body.classList.add("in-section");
    DVIEW.hidden = false;
    dstate.id = null;
    if (!_dorarTitle) _dorarTitle = document.title;
    document.title = DORAR_NAME + " \u2014 \u0645\u0643\u062a\u0628\u062a\u064a";
    renderDorar();
    if (!DATA) load().then(function () { if (DVIEW && !DVIEW.hidden) renderDorar(); });
    if (location.hash !== "#dorar") { try { history.replaceState(null, "", "#dorar"); } catch (e) {} }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeDorar() {
    document.body.classList.remove("in-section");
    if (DVIEW) DVIEW.hidden = true;
    if (_dorarTitle) { document.title = _dorarTitle; _dorarTitle = ""; }
    if (location.hash === "#dorar") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  window.AQWAL = {
    isOpen: function () { return !!(VIEW && !VIEW.hidden); },
    close: close,
    open: open
  };

  function boot() {
    injectCSS();
    mount();
    load();
    if ((location.hash || "").indexOf("#aqwal") === 0) open();
    if ((location.hash || "").indexOf("#dorar") === 0) openDorar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
