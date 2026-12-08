/* مكتبتي — وعظات (wa3zat.js)
   قسم مستقل بيتحمّل لوحده. البيانات في wa3zat.json — الواعظ حقل، مش صفحة ثابتة. */
(function () {
  "use strict";

  var DATA = null, LOADING = null, VIEW = null;
  var state = { preacher: null, sermon: null };

  var CSS = [
    ".sections-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 18px}",
    ".sec-card{display:flex;flex-direction:column;gap:2px;text-align:right;background:linear-gradient(135deg,#f8f2e6 0%,#f1f6f2 100%);border:1px solid #e6e0cf;border-radius:16px;padding:14px 16px;font:inherit;cursor:pointer;box-shadow:0 1px 2px rgba(29,38,34,.05);transition:transform .16s,box-shadow .16s}",
    ".sec-card:hover{transform:translateY(-2px);box-shadow:0 2px 6px rgba(29,38,34,.05),0 14px 28px -18px rgba(29,38,34,.22)}",
    ".sec-n{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:17px;font-weight:600;color:#1d2622}",
    ".sec-s{font-size:11.5px;color:#6c7a73}",
    "body.in-section .toolbar{display:none!important}",
    "body.in-section #homeView,body.in-section #authorView,body.in-section #bookView,body.in-section #chips,body.in-section #viewHead,body.in-section #empty,body.in-section #modes,body.in-section #sectionsRow{display:none!important}",
    ".wa3z{padding-bottom:18px}",
    ".w-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:6px 0 12px}",
    ".w-title{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:26px;font-weight:700;line-height:1.35}",
    ".w-sub{margin:6px 0 18px;color:#6c7a73;font-size:13.5px}",
    ".lamp{width:15px;height:15px;flex:none;vertical-align:-2px;margin-inline-start:6px;stroke:currentColor;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;opacity:.8}",
    ".w-load{color:#6c7a73;font-size:14px;padding:24px 0}",
    ".w-empty{margin:0;padding:26px 10px;text-align:center;color:#6c7a73;font-size:13.5px;line-height:1.9}",
    ".w-back2{margin:0 0 14px}",
    ".w-list{display:flex;flex-direction:column;gap:10px}",
    ".w-preacher{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:right;background:linear-gradient(135deg,#f8f2e6 0%,#f1f6f2 100%);border:1px solid #e6e0cf;border-radius:18px;padding:16px 18px;font:inherit;cursor:pointer;box-shadow:0 1px 2px rgba(29,38,34,.05);transition:transform .16s,box-shadow .16s}",
    ".w-preacher:hover{transform:translateY(-2px);box-shadow:0 2px 6px rgba(29,38,34,.05),0 14px 28px -18px rgba(29,38,34,.22)}",
    ".w-pname{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:18px;font-weight:700;color:#1d2622}",
    ".w-pmeta{font-size:11.5px;color:#6c7a73;margin-top:2px}",
    ".w-card{display:block;width:100%;text-align:right;background:#fff;border:1px solid #e3e9e3;border-radius:18px;padding:16px 18px;font:inherit;cursor:pointer;box-shadow:0 1px 2px rgba(29,38,34,.05)}",
    ".w-card:hover{border-color:#d8e2db}",
    ".w-ctitle{margin:0;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:17px;font-weight:600;line-height:1.7;color:#1d2622}",
    ".w-cex{margin:6px 0 0;font-size:12.5px;color:#6c7a73;line-height:1.85}",
    ".w-read{background:#fff;border:1px solid #e3e9e3;border-radius:20px;padding:20px 18px;box-shadow:0 1px 2px rgba(29,38,34,.05)}",
    ".w-rtitle{margin:0 0 6px;font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:21px;font-weight:700;line-height:1.65;color:#1d2622}",
    ".w-rmeta{margin:0 0 18px;font-size:12.5px;color:#2f6f60}",
    ".w-body{font-family:'Noto Naskh Arabic','Segoe UI',Tahoma,serif;font-size:17px;line-height:2.1;color:#1d2622}",
    ".w-body p{margin:0 0 14px}",
    ".w-body .w-h{margin:22px 0 10px;font-size:18px;font-weight:700;line-height:1.7;color:#2f6f60}",
    ".w-body .w-h:first-child{margin-top:0}",
    ".w-points{margin:0 0 14px;padding:0;list-style:none}",
    ".w-points li{position:relative;padding:0 18px 0 0;margin:0 0 10px;line-height:2.05}",
    ".w-points li:before{content:'';position:absolute;right:2px;top:.95em;width:5px;height:5px;border-radius:50%;background:#c8b98f}",
    ".w-body .w-tag{margin:0 0 14px;font-size:13px;color:#a08a5f;font-family:'IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif;letter-spacing:.01em}",
    ".w-body .w-sign{margin:22px 0 0;font-size:14px;color:#6c7a73;text-align:left;font-family:'IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif}"
  ].join("");

  function $(id) { return document.getElementById(id); }
  var LAMP = "<svg class=\"lamp\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3.6 14.2c0-2.7 3.8-4.9 8.4-4.9s8.4 2.2 8.4 4.9-3.8 4.9-8.4 4.9-8.4-2.2-8.4-4.9z\"/><path d=\"M20.4 13.2l2.2-1.4\"/><path d=\"M12 7.4c1.3-1.4 1.3-2.9 0-4.2-1.3 1.3-1.3 2.8 0 4.2z\"/><path d=\"M3.6 14.4c-1.3.5-1.9 1.5-1.9 2.5\"/></svg>";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  function preachers() { return (DATA && DATA.preachers) || []; }
  function preacherById(id) {
    return preachers().filter(function (p) { return p.id === id; })[0] || null;
  }
  function sermonsOf(pid) {
    return ((DATA && DATA.sermons) || []).filter(function (s) { return s.preacherId === pid; });
  }
  function sermonById(id) {
    return ((DATA && DATA.sermons) || []).filter(function (s) { return s.id === id; })[0] || null;
  }

  function titleOf(text) {
    var lines = String(text || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    for (var i = 0; i < lines.length; i++) {
      if (/^\+{2,3}/.test(lines[i])) {
        var t = lines[i].replace(/^\+{2,3}\s*/, "").trim();
        if (t) return t;
      }
    }
    var first = lines[0] || "";
    return first.replace(/^#+\s*/, "").replace(/^\+{2,3}\s*/, "").trim();
  }
  function excerptOf(text) {
    var plain = String(text || "").split("\n").map(function (s) {
      return s.replace(/^\s*(\+{2,3}|&|\+)\s*/, "").replace(/^#+\s*/, "").trim();
    }).filter(Boolean).join(" · ");
    return plain.length > 110 ? plain.slice(0, 110).trim() + "…" : plain;
  }

  function bodyHTML(text) {
    var lines = String(text || "").replace(/\r/g, "").split("\n");
    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();

    var sig = "";
    var last = lines.length ? lines[lines.length - 1].trim() : "";
    if (lines.length > 1 && last && !/^(\+|#|&)/.test(last) && last.length < 60) {
      sig = last;
      lines = lines.slice(0, -1);
    }

    var out = [], points = [];
    function flush() {
      if (!points.length) return;
      out.push('<ul class="w-points">' + points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>");
      points = [];
    }
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line) return;
      if (/^\+{2,3}/.test(line)) {
        flush();
        var t = line.replace(/^\+{2,3}\s*/, "").trim();
        if (t) out.push('<h3 class="w-h">' + esc(t) + "</h3>");
        return;
      }
      if (/^&/.test(line) || /^\+/.test(line)) {
        points.push(line.replace(/^(&|\+)\s*/, "").trim());
        return;
      }
      if (/^#/.test(line)) {
        flush();
        out.push('<p class="w-tag">' + esc(line.replace(/^#+\s*/, "").trim()) + "</p>");
        return;
      }
      flush();
      out.push("<p>" + esc(line) + "</p>");
    });
    flush();
    if (sig) out.push('<p class="w-sign">' + esc(sig) + "</p>");
    return out.join("");
  }

  function preachersHTML() {
    var list = preachers();
    if (!list.length) return '<p class="w-empty">لسه مفيش وعظات.</p>';
    return '<div class="w-list">' + list.map(function (p) {
      var n = sermonsOf(p.id).length;
      return '<button class="w-preacher" type="button" data-preacher="' + esc(p.id) + '">' +
        "<span><span class=\"w-pname\">" + LAMP + esc(p.name) + "</span>" +
        '<span class="w-pmeta">' + (n ? toAr(n) + (n === 1 ? " عظة" : " عظات") : "لسه مفيش") + "</span></span>" +
      "</button>";
    }).join("") + "</div>";
  }

  function folderHTML() {
    var p = preacherById(state.preacher);
    if (!p) return preachersHTML();
    var list = sermonsOf(p.id);
    var cards = list.length
      ? list.map(function (s) {
          return '<button class="w-card" type="button" data-sermon="' + esc(s.id) + '">' +
            '<h3 class="w-ctitle">' + esc(titleOf(s.text)) + "</h3>" +
            '<p class="w-cex">' + esc(excerptOf(s.text)) + "</p>" +
          "</button>";
        }).join("")
      : '<p class="w-empty">لسه مفيش وعظات.</p>';
    return '<button class="backbtn w-back2" type="button" data-wa3z-back><span aria-hidden="true">→</span> كل الوعظات</button>' +
      '<h3 class="w-title" style="font-size:22px;margin:0 0 14px">' + LAMP + esc(p.name) + "</h3>" +
      '<div class="w-list">' + cards + "</div>";
  }

  function readerHTML() {
    var s = sermonById(state.sermon);
    if (!s) return folderHTML();
    var p = preacherById(s.preacherId);
    return '<button class="backbtn w-back2" type="button" data-sermon-back><span aria-hidden="true">→</span> ' + esc(p ? p.name : "رجوع") + "</button>" +
      '<article class="w-read">' +
        '<h3 class="w-rtitle">' + esc(titleOf(s.text)) + "</h3>" +
        '<p class="w-rmeta">' + esc(p ? p.name : "") + "</p>" +
        '<div class="w-body">' + bodyHTML(s.text) + "</div>" +
      "</article>";
  }

  function render() {
    if (!VIEW) return;
    if (!DATA) { VIEW.innerHTML = '<p class="w-load">بيتم التحميل…</p>'; return; }
    var body = state.sermon ? readerHTML() : state.preacher ? folderHTML() : preachersHTML();
    VIEW.innerHTML =
      '<div class="w-head"><button class="backbtn" type="button" data-wa3z-close><span aria-hidden="true">→</span> رجوع</button></div>' +
      '<h2 class="w-title">وعظات</h2>' +
      '<p class="w-sub">عظات وكلمات روحية</p>' +
      body;
  }

  function onClick(e) {
    var t;
    if (e.target.closest("[data-wa3z-close]")) { close(); return; }
    if (e.target.closest("[data-wa3z-back]")) { state.preacher = null; state.sermon = null; render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (e.target.closest("[data-sermon-back]")) { state.sermon = null; render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-preacher]"))) { state.preacher = t.getAttribute("data-preacher"); state.sermon = null; render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    if ((t = e.target.closest("[data-sermon]"))) { state.sermon = t.getAttribute("data-sermon"); render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  }

  function injectCSS() {
    if ($("wa3zCSS")) return;
    var s = document.createElement("style");
    s.id = "wa3zCSS"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function mount() {
    if (!VIEW) {
      var host = document.querySelector("main.wrap") || document.querySelector("main") || document.body;
      var sec = document.createElement("section");
      sec.id = "wa3zView"; sec.className = "wa3z";
      sec.setAttribute("aria-label", "وعظات");
      sec.hidden = true;
      host.appendChild(sec);
      VIEW = sec;
      VIEW.addEventListener("click", onClick);
    }
    var modes = $("modes");
    if (modes && !document.querySelector('[data-sec="wa3z"]')) {
      var row = $("sectionsRow");
      if (!row) {
        row = document.createElement("div");
        row.id = "sectionsRow"; row.className = "sections-row";
        modes.parentNode.insertBefore(row, modes.nextSibling);
      }
      var b = document.createElement("button");
      b.type = "button"; b.className = "sec-card"; b.setAttribute("data-sec", "wa3z");
      b.innerHTML = '<span class="sec-n">وعظات</span><span class="sec-s">عظات وكلمات روحية</span>';
      b.addEventListener("click", open);
      row.appendChild(b);
    }
  }

  function open() {
    if (window.AQWAL && window.AQWAL.isOpen && window.AQWAL.isOpen()) window.AQWAL.close();
    mount();
    document.body.classList.add("in-section");
    VIEW.hidden = false;
    state.preacher = null; state.sermon = null;
    render();
    if (!DATA) load().then(function () { if (VIEW && !VIEW.hidden) render(); });
    if (location.hash !== "#wa3z") { try { history.replaceState(null, "", "#wa3z"); } catch (e) {} }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function close() {
    document.body.classList.remove("in-section");
    if (VIEW) VIEW.hidden = true;
    if (location.hash === "#wa3z") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function load() {
    if (LOADING) return LOADING;
    LOADING = fetch("wa3zat.json", { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("wa3zat " + r.status); return r.json(); })
      .then(function (d) { DATA = d || {}; })
      .catch(function () { DATA = { preachers: [], sermons: [] }; });
    return LOADING;
  }

  window.WAAZ = {
    isOpen: function () { return !!(VIEW && !VIEW.hidden); },
    close: close,
    open: open
  };

  function boot() {
    injectCSS();
    mount();
    load();
    if ((location.hash || "").indexOf("#wa3z") === 0) open();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
