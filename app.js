/* مكتبتي — app logic */
(function () {
  "use strict";

  var DATA = window.LIBRARY;

  /* اسم المكتبة: مكان واحد للتغيير */
  var SITE_NAME = DATA.site.title;
  var CREDIT = DATA.site.owner;

  /* نموذج الاستعارة (Google Form) */
  var BORROW_FORM = {
    view: "https://docs.google.com/forms/d/e/1FAIpQLSdE87qQGO9enl9UXICRJ-ovCQjcS8CxldYRuk_F5lWuK82sww/viewform",
    entryTitle: "447535442"
  };

  var CAT_LABEL = {};
  DATA.categories.forEach(function (c) { CAT_LABEL[c.id] = c.label; });
  var AUTHORS = {};
  DATA.authors.forEach(function (a) { AUTHORS[a.id] = a.name; });
  /* ---------- أرقام المكتبة (خاصة) ----------
     الموقع مفتوح للكل. الأرقام بس بتظهر لما صاحبة المكتبة تدخل كلمة السر.
     المنشور هو بصمة SHA-256 بس، مفيش كلمة سر في أي ملف. */
  var ADMIN = (DATA.admin && DATA.admin.sha256) || "";
  var COUNTS_KEY = "maktabti_counts";

  var state = { q: "", cat: "all", mode: "home", author: null, books: [], counts: false };

  /* ---------- helpers ---------- */
  function norm(s) {
    return (s || "")
      .replace(/[\u064B-\u0652\u0670\u0640\u200c\u200d]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }
  function toAr(n) {
    return String(n).replace(/[0-9]/g, function (d) {
      return "٠١٢٣٤٥٦٧٨٩"[+d];
    });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isPdf(b) { return b.type === "pdf"; }
  function setHash(h) {
    try { history.replaceState(null, "", h ? "#" + h : location.pathname + location.search); } catch (e) {}
  }
  function shelfLabel(id) { return "رف " + toAr(id); }
  function authorNames(b) {
    return (b.authorIds || []).map(function (id) { return AUTHORS[id] || ""; }).filter(Boolean);
  }
  function authorLine(b) {
    var n = authorNames(b);
    return n.length ? n.join(" و ") : "";
  }
  function searchBlob(b) {
    return norm(
      [b.title, b.subtitle, b.series, b.volume, b.notes, authorLine(b), b.authorRaw, CAT_LABEL[b.category]]
        .join(" ")
    );
  }
  /* الكتب بتتحمّل من catalog.json بعد تسجيل الدخول */

  /* ---------- IndexedDB (إضافة كتاب محلي) ---------- */
  var DB_NAME = "maktabti", DB_VER = 1;
  function openDB() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB_NAME, DB_VER);
      r.onupgradeneeded = function () {
        var db = r.result;
        if (!db.objectStoreNames.contains("books")) db.createObjectStore("books", { keyPath: "id" });
        if (!db.objectStoreNames.contains("files")) db.createObjectStore("files", { keyPath: "id" });
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(store, mode, fn) {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(store, mode);
        var s = t.objectStore(store);
        var req = fn(s);
        t.oncomplete = function () { res(req ? req.result : undefined); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }
  function loadLocal() {
    return tx("books", "readonly", function (s) { return s.getAll(); })
      .then(function (rows) {
        (rows || []).forEach(function (b) {
          b.local = true;
          b._s = searchBlob(b);
          state.books.push(b);
        });
      })
      .catch(function () { /* IndexedDB غير متاح */ });
  }

  /* ---------- الشاشة الحالية ---------- */
  function screenNow() {
    if (state.q.trim()) return "results";
    if (state.author) return "author";
    if (state.cat !== "all") return "cat";
    return state.mode; /* home | authors | pdf */
  }
  function matchQ(b) {
    var q = norm(state.q);
    if (!q) return true;
    var terms = q.split(" ");
    for (var i = 0; i < terms.length; i++) {
      if (b._s.indexOf(terms[i]) === -1) return false;
    }
    return true;
  }
  function matchCat(b) {
    return state.cat === "all" || b.category === state.cat;
  }
  function inScope(b, s) {
    if (s === "author") return (b.authorIds || []).indexOf(state.author) !== -1;
    if (s === "cat" || s === "results") return matchCat(b);
    return true;
  }
  function currentList() {
    var s = screenNow();
    var wantPdf = s === "pdf";
    return state.books.filter(function (b) {
      return isPdf(b) === wantPdf && matchQ(b) && inScope(b, s);
    });
  }
  /* كتب PDF بتظهر كمان جوه القسم/البحث/المؤلف — من غير ما تتحسب */
  function extrasFor() {
    var s = screenNow();
    if (s === "pdf" || s === "home" || s === "authors") return [];
    return state.books.filter(function (b) {
      return isPdf(b) && matchQ(b) && inScope(b, s);
    });
  }
  function physicalCount() {
    return state.books.filter(function (b) { return !isPdf(b); }).length;
  }

  /* ---------- render ---------- */
  var $ = function (id) { return document.getElementById(id); };

  function setModeUI(s) {
    var tab = s === "authors" ? "authors" : s === "pdf" ? "pdf" : "home";
    [].forEach.call($("modes").children, function (b) {
      var on = b.getAttribute("data-mode") === tab;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function renderHome() {
    var phys = state.books.filter(function (b) { return !isPdf(b); });
    var pdfs = state.books.filter(isPdf);
    var counts = {};
    phys.forEach(function (b) { counts[b.category] = (counts[b.category] || 0) + 1; });

    var tiles = DATA.categories
      .filter(function (c) { return counts[c.id]; })
      .map(function (c) { return { id: c.id, label: c.label, n: counts[c.id] }; })
      .sort(function (a, b) { return b.n - a.n; });

    var shelfLine = "";
    if (state.counts) {
      var shelfIds = [];
      phys.forEach(function (b) { if (b.shelf && shelfIds.indexOf(b.shelf) === -1) shelfIds.push(b.shelf); });
      shelfIds.sort();
      shelfLine = shelfIds.map(function (id) { return '<span class="sc-shelf">' + shelfLabel(id) + "</span>"; }).join("");
    }
    var shelfCards = state.counts
      ? '<div class="shelfcard"><div class="sc-main"><h2>المكتبة</h2>' +
        '<p class="sc-count"><b>' + toAr(phys.length) + "</b> كتاب</p>" +
        (shelfLine ? '<p class="sc-shelves">' + shelfLine + "</p>" : "") +
        "</div></div>"
      : "";

    var tilesHtml = tiles.map(function (t) {
      return '<button class="tile' + (state.counts ? "" : " quiet") + '" type="button" data-cat="' + esc(t.id) + '">' +
        '<span class="t-name">' + esc(t.label) + "</span>" +
        (state.counts ? '<span class="t-n">' + toAr(t.n) + "</span>" : "") + "</button>";
    }).join("");

    if (pdfs.length) {
      tilesHtml += '<button class="tile tile-pdf' + (state.counts ? "" : " quiet") + '" type="button" data-go="pdf">' +
        '<span class="t-name">كتب PDF</span>' +
        (state.counts ? '<span class="t-n">' + toAr(pdfs.length) + "</span>" : "") + "</button>";
    }

    $("homeView").innerHTML = shelfCards +
      '<div class="sec-title"><h3>الأقسام</h3>' +
      (state.counts ? '<span class="hint">' + toAr(tiles.length) + " قسم</span>" : "") + "</div>" +
      '<div class="tiles">' + tilesHtml + "</div>";
  }

  function cardHTML(b) {
    var vol = b.volume && norm(b.title).indexOf(norm(b.volume)) === -1 ? b.volume : "";
    var a = authorLine(b);
    var isP = isPdf(b);
    var aid = (b.authorIds || [])[0] || "";
    return '<article class="book' + (isP ? " is-pdf" : "") + '" data-id="' + esc(b.id) + '">' +
      (function () {
        var badges = (isP ? '<span class="badge pdfb">PDF</span>'
          : (state.counts ? '<span class="badge">' + shelfLabel(b.shelf) + "</span>" : "")) +
          (vol ? '<span class="badge vol">' + esc(vol) + "</span>" : "") +
          (b.number ? '<span class="badge num">رقم ' + esc(b.number) + "</span>" : "") +
          (b.local ? '<span class="badge local">مضاف</span>' : "");
        return badges ? '<div class="book-top">' + badges + "</div>" : "";
      })() +
      '<h3 class="b-title">' + esc(b.title) + "</h3>" +
      (b.subtitle ? '<p class="subtitle">' + esc(b.subtitle) + "</p>" : "") +
      (a ? '<button class="author" type="button" data-author="' + esc(aid) + '"' +
           (aid ? "" : " disabled") + ' title="كل كتب ' + esc(a) + '">' +
           '<span class="author-name">' + esc(a) + "</span>" +
           (aid ? '<span class="author-more">كل كتبه</span>' : "") + "</button>" : "") +
      '<div class="meta"><span class="cat">' + esc(CAT_LABEL[b.category] || "") + "</span></div>" +
      "</article>";
  }

  function sectionRow(n) {
    return '<div class="secrow"><span>كتب PDF' +
      (state.counts ? '<span class="n">' + toAr(n) + "</span>" : "") +
      '</span><span class="hint">للقراءة من الموقع</span></div>';
  }

  function renderViewHead(s, list, extras) {
    var head = $("viewHead");
    var title = "", count = "", sub = "";
    var pdfTag = extras.length ? ' <span class="pdfn">+ ' + toAr(extras.length) + " PDF</span>" : "";

    if (s === "pdf") {
      title = "كتب PDF";
      count = "<b>" + toAr(list.length) + "</b> كتاب PDF";
      sub = "كتب بتتقرا من الموقع على طول.";
    } else if (s === "author") {
      title = AUTHORS[state.author] || "";
      count = "<b>" + toAr(list.length) + "</b> كتاب" + pdfTag;
      sub = "";
    } else if (s === "cat") {
      title = CAT_LABEL[state.cat] || "";
      count = "<b>" + toAr(list.length) + "</b> كتاب" + pdfTag;
    } else {
      title = "نتايج البحث";
      count = "<b>" + toAr(list.length) + "</b> نتيجة" + pdfTag;
    }

    if (!state.counts) count = "";
    head.innerHTML =
      '<div class="vh-top">' +
        '<button class="backbtn" type="button" data-back><span aria-hidden="true">→</span> رجوع</button>' +
        '<p class="vh-count">' + count + "</p>" +
      "</div>" +
      '<h2 class="vh-title">' + esc(title) + "</h2>" +
      (sub ? '<p class="vh-sub">' + sub + "</p>" : "");
    head.hidden = false;
  }

  function renderChips(s) {
    var wantPdf = s === "pdf";
    var pool = state.books.filter(function (b) { return isPdf(b) === wantPdf; });
    var counts = {};
    pool.forEach(function (b) { counts[b.category] = (counts[b.category] || 0) + 1; });
    var html = '<button class="chip' + (state.cat === "all" ? " on" : "") + '" data-cat="all">الكل' +
      (state.counts ? '<span class="n">' + toAr(pool.length) + "</span>" : "") + "</button>";
    DATA.categories.forEach(function (c) {
      if (!counts[c.id]) return;
      html += '<button class="chip' + (state.cat === c.id ? " on" : "") + '" data-cat="' + c.id + '">' +
        esc(c.label) + (state.counts ? '<span class="n">' + toAr(counts[c.id]) + "</span>" : "") + "</button>";
    });
    $("chips").innerHTML = html;
  }

  function renderAuthors() {
    var by = {};
    state.books.forEach(function (b) {
      if (isPdf(b)) return;
      (b.authorIds || []).forEach(function (id) {
        by[id] = by[id] || { n: 0, shelves: {} };
        by[id].n++;
        by[id].shelves[b.shelf] = true;
      });
    });
    var rows = Object.keys(by).map(function (id) {
      return { id: id, n: by[id].n, shelves: Object.keys(by[id].shelves).map(Number).sort() };
    });
    rows.sort(function (a, b) {
      if (b.n !== a.n) return b.n - a.n;
      return (AUTHORS[a.id] || "").localeCompare(AUTHORS[b.id] || "", "ar");
    });
    $("authorView").innerHTML =
      (state.counts ? '<div class="vh-top"><p class="vh-count"><b>' + toAr(rows.length) + "</b> مؤلف</p></div>" : "") +
      '<h2 class="vh-title">المؤلفون</h2>' +
      rows.map(function (r) {
        return '<button class="author-row" type="button" data-author="' + esc(r.id) + '">' +
          '<span><span class="name">' + esc(AUTHORS[r.id] || "") + "</span></span>" +
          (state.counts ? '<span class="c"><b>' + toAr(r.n) + "</b> كتاب</span>" : "") + "</button>";
      }).join("");
  }

  function render() {
    var s = screenNow();
    var list = currentList();
    var extras = extrasFor();

    $("homeView").hidden = s !== "home";
    $("authorView").hidden = s !== "authors";
    $("bookView").hidden = s === "home" || s === "authors";
    $("chips").hidden = s === "home" || s === "authors" || s === "author";
    setModeUI(s);

    if (s === "home") {
      $("viewHead").hidden = true;
      $("chips").hidden = true;
      $("empty").hidden = true;
      renderHome();
    } else if (s === "authors") {
      $("viewHead").hidden = true;
      $("chips").hidden = true;
      $("empty").hidden = true;
      renderAuthors();
    } else {
      renderViewHead(s, list, extras);
      renderChips(s);
      $("chips").hidden = s === "author";
      $("bookView").innerHTML = list.map(cardHTML).join("") +
        (extras.length ? sectionRow(extras.length) + extras.map(cardHTML).join("") : "");
      $("empty").textContent = s === "pdf" ? "مفيش كتب PDF لسه." : "مفيش نتايج مطابقة.";
      $("empty").hidden = list.length + extras.length > 0;
    }
    $("clearQ").hidden = !state.q;
  }

  /* ---------- تنقّل ---------- */
  function goHome() {
    state.q = ""; $("q").value = "";
    state.cat = "all";
    state.author = null;
    state.mode = "home";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openAuthor(id) {
    if (!id) return;
    state.author = id;
    state.q = ""; $("q").value = "";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openCategory(id) {
    state.cat = id;
    state.q = ""; $("q").value = "";
    state.author = null;
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function goBack() {
    var s = screenNow();
    if (s === "results") { state.q = ""; $("q").value = ""; }
    else if (s === "author") { state.author = null; }
    else if (s === "cat") { state.cat = "all"; }
    else if (s === "pdf") { state.mode = "home"; }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- detail sheet ---------- */
  function openBook(id) {
    var b = state.books.filter(function (x) { return x.id === id; })[0];
    if (!b) return;
    var vol = b.volume && norm(b.title).indexOf(norm(b.volume)) === -1 ? b.volume : "";
    var isP = isPdf(b);
    var rows = [
      ["القسم", CAT_LABEL[b.category] || ""],
      isP ? ["النوع", "PDF"] : (state.counts ? ["الرف", shelfLabel(b.shelf)] : null),
      vol ? ["الجزء", b.volume] : null,
      b.number ? ["الرقم", b.number] : null,
      b.series ? ["السلسلة", b.series] : null
    ].filter(Boolean);
    var aName = authorLine(b);
    var aid = (b.authorIds || [])[0] || "";

    var html = "<h2>" + esc(b.title) + "</h2>" +
      (b.subtitle ? '<p class="subtitle">' + esc(b.subtitle) + "</p>" : "") +
      (aName
        ? '<button class="byline byline-btn" type="button" data-sheet-author="' + esc(aid) + '"' +
          (aid ? "" : " disabled") + ">" + esc(aName) +
          (aid ? ' <span class="author-more">كل كتبه</span>' : "") + "</button>"
        : '<p class="byline">المؤلف غير مذكور</p>') +
      "<dl>" + rows.map(function (r) {
        return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>";
      }).join("") + "</dl>" +
      (b.notes ? '<p class="note">' + esc(b.notes) + "</p>" : "") +
      '<div class="actions">' +
        (isP ? '<button class="primary" type="button" id="readBtn">اقرأ الكتاب</button>'
             : '<button class="primary" type="button" id="borrowBtn">استعارة</button>') +
        (b.local ? '<button class="ghost" type="button" id="delBtn">حذف</button>' : "") +
      "</div>" +
      (isP ? '<p class="tiny">القراءة من داخل الموقع على طول.</p>'
           : '<p class="tiny">الاستعارة بتفتح نموذج صغير تكتب فيه اسمك ووسيلة تواصل معاك.</p>');

    $("sheetBody").innerHTML = html;
    $("sheet").hidden = false;
    document.body.style.overflow = "hidden";
    setHash("book-" + id);

    var sb = $("sheetBody").querySelector("[data-sheet-author]");
    if (sb) sb.addEventListener("click", function () {
      var id2 = sb.getAttribute("data-sheet-author");
      closeSheet();
      openAuthor(id2);
    });
    var bb = $("borrowBtn");
    if (bb) bb.addEventListener("click", function () { borrow(b); });
    var rb = $("readBtn");
    if (rb) rb.addEventListener("click", function () { closeSheet(); openReader(b); });
    var db = $("delBtn");
    if (db) db.addEventListener("click", function () { removeLocal(b); });
  }
  function closeSheet() {
    $("sheet").hidden = true;
    document.body.style.overflow = "";
    setHash("");
  }

  function borrow(b) {
    if (!BORROW_FORM.view) return;
    var url = BORROW_FORM.view + "?usp=pp_url&entry." + BORROW_FORM.entryTitle + "=" + encodeURIComponent(b.title);
    window.open(url, "_blank", "noopener");
  }

  function removeLocal(b) {
    tx("books", "readwrite", function (s) { return s.delete(b.id); }).then(function () {
      state.books = state.books.filter(function (x) { return x.id !== b.id; });
      closeSheet();
      render();
    });
  }

  /* ---------- قارئ PDF داخل الصفحة ---------- */
  var PDFJS_VER = "3.11.174";
  var PDFJS_BASE = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/" + PDFJS_VER + "/";
  function loadPdfJs() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (window.__pdfjsP) return window.__pdfjsP;
    window.__pdfjsP = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = PDFJS_BASE + "pdf.min.js";
      s.onload = function () {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_BASE + "pdf.worker.min.js";
        } catch (e) {}
        res(window.pdfjsLib);
      };
      s.onerror = function () { rej(new Error("pdfjs")); };
      document.head.appendChild(s);
    });
    return window.__pdfjsP;
  }
  var readerSeq = 0;
  function closeReader() {
    readerSeq++;
    if (window.__readerIO) { try { window.__readerIO.disconnect(); } catch (e) {} window.__readerIO = null; }
    $("reader").hidden = true;
    $("readerBody").innerHTML = "";
    $("readerPages").textContent = "";
    document.body.style.overflow = "";
    setHash("");
  }
  function openReader(b) {
    if (!b.file) return;
    var seq = ++readerSeq;
    $("readerTitle").textContent = b.title;
    $("readerPages").textContent = "";
    $("reader").hidden = false;
    document.body.style.overflow = "hidden";
    setHash("read-" + b.id);
    var body = $("readerBody");
    body.innerHTML = '<p class="rload">بيتم تحميل الكتاب…</p>';
    body.scrollTop = 0;

    function fallback() {
      if (seq !== readerSeq) return;
      body.innerHTML = '<iframe class="rframe" title="' + esc(b.title) +
        '" src="' + esc(b.file) + '#toolbar=0&navpanes=0&view=FitH"></iframe>';
    }

    loadPdfJs()
      .then(function (pdfjs) { return pdfjs.getDocument({ url: b.file }).promise; })
      .then(function (pdf) {
        if (seq !== readerSeq) return;
        body.innerHTML = "";
        $("readerPages").textContent = toAr(pdf.numPages) + " صفحة";
        var cw = Math.max(240, body.clientWidth - 24);
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        var holder = document.createElement("div");
        holder.className = "rpages";
        body.appendChild(holder);
        var items = [];
        var chain = Promise.resolve();
        for (var n = 1; n <= pdf.numPages; n++) {
          (function (num) {
            chain = chain.then(function () {
              if (seq !== readerSeq) return;
              return pdf.getPage(num).then(function (page) {
                if (seq !== readerSeq) return;
                var v1 = page.getViewport({ scale: 1 });
                var d = document.createElement("div");
                d.className = "rholder";
                d.style.aspectRatio = v1.width + " / " + v1.height;
                holder.appendChild(d);
                items.push({ num: num, el: d });
              });
            });
          })(n);
        }
        return chain.then(function () {
          if (seq !== readerSeq) return;
          var drawn = {};
          function draw(it) {
            if (!it || drawn[it.num] || seq !== readerSeq) return;
            drawn[it.num] = true;
            pdf.getPage(it.num).then(function (page) {
              if (seq !== readerSeq) return;
              var v1 = page.getViewport({ scale: 1 });
              var scale = (cw / v1.width) * dpr;
              var vp = page.getViewport({ scale: scale });
              var c = document.createElement("canvas");
              c.className = "rpage";
              c.width = Math.floor(vp.width);
              c.height = Math.floor(vp.height);
              c.style.width = "100%";
              it.el.innerHTML = "";
              it.el.appendChild(c);
              page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise.catch(function () {});
            }).catch(function () {});
          }
          if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (entries) {
              entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                for (var i = 0; i < items.length; i++) {
                  if (items[i].el === en.target) { draw(items[i]); break; }
                }
              });
            }, { root: body, rootMargin: "900px 0px" });
            items.forEach(function (it) { io.observe(it.el); });
            window.__readerIO = io;
          } else {
            items.forEach(draw);
          }
          draw(items[0]);
        });
      })
      .catch(fallback);
  }

  /* ---------- add book ---------- */
  function initAddForm() {
    var sel = $("catSelect");
    sel.innerHTML = DATA.categories.map(function (c) {
      return '<option value="' + c.id + '">' + esc(c.label) + "</option>";
    }).join("");

    $("addForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var title = f.title.value.trim();
      if (!title) return;
      var id = "local-" + Date.now();
      var book = {
        id: id,
        shelf: parseInt(f.shelf.value, 10) || 1,
        number: f.number.value.trim(),
        title: title,
        subtitle: "",
        authorIds: [],
        authorRaw: f.author.value.trim(),
        volume: f.volume.value.trim(),
        series: "",
        category: f.category.value,
        notes: f.notes.value.trim(),
        local: true
      };
      tx("books", "readwrite", function (s) { return s.put(book); }).then(function () {
        book._s = searchBlob(book);
        state.books.push(book);
        f.reset();
        $("addMsg").textContent = "اتحفظ";
        setTimeout(function () { $("addMsg").textContent = ""; }, 2500);
        render();
      });
    });
  }

  /* ---------- events ---------- */
  function initEvents() {
    $("q").addEventListener("input", function (e) {
      state.q = e.target.value;
      render();
    });
    $("clearQ").addEventListener("click", function () {
      state.q = "";
      $("q").value = "";
      $("q").focus();
      render();
    });
    $("modes").addEventListener("click", function (e) {
      var m = e.target.closest(".mode");
      if (!m) return;
      state.mode = m.getAttribute("data-mode");
      state.cat = "all";
      state.author = null;
      state.q = ""; $("q").value = "";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    $("homeView").addEventListener("click", function (e) {
      var pdfBtn = e.target.closest('[data-go="pdf"]');
      if (pdfBtn) {
        state.mode = "pdf";
        state.cat = "all";
        state.author = null;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      var t = e.target.closest("[data-cat]");
      if (t) openCategory(t.getAttribute("data-cat"));
    });
    $("chips").addEventListener("click", function (e) {
      var c = e.target.closest(".chip");
      if (!c) return;
      state.cat = c.getAttribute("data-cat");
      state.author = null;
      render();
    });
    $("viewHead").addEventListener("click", function (e) {
      if (e.target.closest("[data-back]")) goBack();
    });
    $("bookView").addEventListener("click", function (e) {
      var a = e.target.closest(".author");
      if (a && a.getAttribute("data-author")) {
        e.stopPropagation();
        openAuthor(a.getAttribute("data-author"));
        return;
      }
      var card = e.target.closest(".book");
      if (card) openBook(card.getAttribute("data-id"));
    });
    $("authorView").addEventListener("click", function (e) {
      var r = e.target.closest(".author-row");
      if (!r) return;
      openAuthor(r.getAttribute("data-author"));
    });
    $("sheet").addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-close")) closeSheet();
    });
    $("reader").addEventListener("click", function (e) {
      if (e.target.closest("[data-rclose]")) closeReader();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeReader(); closeSheet(); }
    });
  }

  /* ---------- تحميل الكتب + البوابة ---------- */
  function loadCatalog() {
    return fetch("catalog.json", { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("catalog " + r.status);
        return r.json();
      })
      .then(function (d) {
        var books = (d && d.books) || [];
        books.forEach(function (b) { b._s = searchBlob(b); });
        DATA.books = books;
        state.books = books.slice();
      });
  }

  function sha256Hex(str) {
    var data = new TextEncoder().encode(str);
    return crypto.subtle.digest("SHA-256", data).then(function (buf) {
      var bytes = new Uint8Array(buf), out = "";
      for (var i = 0; i < bytes.length; i++) out += ("0" + bytes[i].toString(16)).slice(-2);
      return out;
    });
  }

  function startLibrary() {
    loadCatalog()
      .then(function () { return loadLocal(); })
      .then(function () { render(); openFromHash(); })
      .catch(function () {
        $("empty").textContent = "مش عارفين نحمّل الكتب دلوقتي. جرّب تحديث الصفحة.";
        $("empty").hidden = false;
      });
  }

  function openFromHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (h === "stats") {
      if (state.counts) { openStats(); } else { $("adminModal").hidden = false; }
      return;
    }
    var m = h.match(/^(book|read)-(.+)$/);
    if (!m) return;
    var b = state.books.filter(function (x) { return x.id === m[2]; })[0];
    if (!b) return;
    if (m[1] === "read" && isPdf(b)) { openReader(b); return; }
    openBook(b.id);
  }

  function statsHTML() {
    var all = state.books;
    var phys = all.filter(function (b) { return !isPdf(b); });
    var pdfs = all.filter(isPdf);
    var catPhys = {}, catPdf = {}, shelfCount = {}, authors = {}, noAuthor = 0, local = 0;
    phys.forEach(function (b) { catPhys[b.category] = (catPhys[b.category] || 0) + 1; });
    pdfs.forEach(function (b) { catPdf[b.category] = (catPdf[b.category] || 0) + 1; });
    phys.forEach(function (b) { if (b.shelf) shelfCount[b.shelf] = (shelfCount[b.shelf] || 0) + 1; });
    all.forEach(function (b) {
      if (b.local) local++;
      var ids = b.authorIds || [];
      if (!ids.length) { noAuthor++; return; }
      ids.forEach(function (i) { if (AUTHORS[i]) authors[i] = 1; });
    });

    var cats = DATA.categories.map(function (c) {
      var n = catPhys[c.id] || 0, p = catPdf[c.id] || 0;
      if (!n && !p) return "";
      var val = "<b>" + toAr(n) + "</b>";
      if (p) val += " <span>+ " + toAr(p) + " PDF</span>";
      return '<div class="sr"><span class="lbl">' + esc(c.label) + '</span><span class="val">' + val + "</span></div>";
    }).join("");

    var shelfIds = Object.keys(shelfCount).sort(function (a, b) { return a - b; });
    var shelves = shelfIds.map(function (id) {
      return '<div class="sr"><span class="lbl">' + esc(shelfLabel(id)) + '</span><span class="val"><b>' +
        toAr(shelfCount[id]) + "</b></span></div>";
    }).join("");

    var total = all.length;
    return '<div class="stats-top">' +
        '<div class="st"><b>' + toAr(total) + '</b><span>إجمالي الكتب</span></div>' +
        '<div class="st"><b>' + toAr(phys.length) + '</b><span>كتب ورقية</span></div>' +
        '<div class="st"><b>' + toAr(pdfs.length) + '</b><span>كتب PDF</span></div>' +
      "</div>" +
      '<div class="stats-block"><h3>الكتب في كل قسم</h3><div class="stats-list">' + cats + "</div></div>" +
      '<div class="stats-block"><h3>الكتب في كل رف</h3><div class="stats-list">' + shelves +
        '<div class="sr"><span class="lbl">كتب PDF (من غير رف)</span><span class="val"><b>' + toAr(pdfs.length) + "</b></span></div>" +
      "</div></div>" +
      '<div class="stats-block"><h3>المؤلفون</h3><div class="stats-list">' +
        '<div class="sr"><span class="lbl">مؤلفين عندهم كتب</span><span class="val"><b>' + toAr(Object.keys(authors).length) + "</b></span></div>" +
        '<div class="sr"><span class="lbl">كتب من غير مؤلف</span><span class="val"><b>' + toAr(noAuthor) + "</b></span></div>" +
        '<div class="sr"><span class="lbl">كتب مضافة على الجهاز</span><span class="val"><b>' + toAr(local) + "</b></span></div>" +
      "</div></div>";
  }

  function openStats() {
    $("statsBody").innerHTML = statsHTML();
    $("statsModal").hidden = false;
    setHash("stats");
  }

  function closeStats() {
    $("statsModal").hidden = true;
    setHash("");
  }

  function syncAdminUI() {
    $("adminOut").hidden = !state.counts;
    $("statsBtn").hidden = !state.counts;
    $("adminLink").hidden = !!state.counts;
  }

  function closeAdmin() {
    $("adminModal").hidden = true;
    $("adminErr").hidden = true;
    $("adminForm").reset();
  }

  function initAdmin() {
    $("adminLink").addEventListener("click", function () {
      if (state.counts) return;
      $("adminModal").hidden = false;
      setTimeout(function () {
        var i = $("adminForm").querySelector('input[name="p"]');
        if (i) i.focus();
      }, 70);
    });
    $("adminModal").addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-admin-close")) closeAdmin();
    });
    $("statsBtn").addEventListener("click", function () { openStats(); });
    $("statsModal").addEventListener("click", function (e) {
      if (e.target.hasAttribute("data-stats-close")) closeStats();
    });
    $("adminForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var err = $("adminErr");
      err.hidden = true;
      if (!ADMIN) return;
      if (!window.crypto || !window.crypto.subtle) {
        err.textContent = "المتصفح مش بيدعم ده.";
        err.hidden = false;
        return;
      }
      sha256Hex(f.p.value).then(function (hex) {
        if (hex === String(ADMIN).toLowerCase()) {
          state.counts = true;
          try { sessionStorage.setItem(COUNTS_KEY, "1"); } catch (e1) {}
          f.reset();
          closeAdmin();
          syncAdminUI();
          render();
          if ((location.hash || "").replace(/^#/, "") === "stats") openStats();
        } else {
          err.textContent = "كلمة السر مش مظبوطة.";
          err.hidden = false;
          f.p.value = "";
          f.p.focus();
        }
      });
    });
    $("adminOut").addEventListener("click", function () {
      state.counts = false;
      try { sessionStorage.removeItem(COUNTS_KEY); } catch (e) {}
      syncAdminUI();
      render();
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    $("siteTitle").textContent = SITE_NAME;
    document.title = SITE_NAME + " — مكتبة كتب قبطية أرثوذكسية";
    $("credit").textContent = CREDIT;
    $("tagline").textContent = "";
    initEvents();
    initAddForm();
    initAdmin();
    try { state.counts = sessionStorage.getItem(COUNTS_KEY) === "1"; } catch (e) {}
    syncAdminUI();
    startLibrary();
  }

  window.addEventListener("hashchange", function () { openFromHash(); });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
