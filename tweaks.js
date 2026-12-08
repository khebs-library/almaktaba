/* مكتبتي — لمسات صغيرة (tweaks.js)
   ملف تعديلات بيتحمّل آخر حاجة، عشان أي طلب صغير في الشكل يتعمل هنا
   من غير ما نلمس app.js. كل حاجة جوّاه دفاعية: لو العنصر مش موجود، مايعملش حاجة. */
(function () {
  "use strict";

  function isDev() {
    try {
      if (document.body && /(^|\s)(admin|dev|devmode)(\s|$)/.test(document.body.className || "")) return true;
      var out = document.getElementById("adminOut");
      if (out && out.offsetParent !== null && getComputedStyle(out).display !== "none") return true;
      var stats = document.getElementById("statsBtn");
      if (stats && stats.offsetParent !== null && getComputedStyle(stats).display !== "none") return true;
    } catch (e) {}
    return false;
  }

  function addBlock() {
    try {
      var footer = document.querySelector("footer");
      if (!footer) return null;
      var all = Array.prototype.slice.call(footer.querySelectorAll("details, summary, button, label, div, p, a, span"));
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        var t = (el.textContent || "").replace(/\s+/g, " ").trim();
        if (t.indexOf("إضافة كتاب") === -1) continue;
        if (/Made by Mariam/.test(t)) continue;
        if (t.length > 220) continue;
        var box = el.closest("details.addbox, form, section, div") || el;
        if (box && /Made by Mariam/.test(box.textContent || "")) box = el;
        return box || el;
      }
    } catch (e) {}
    return null;
  }

  function creditEl() {
    try {
      var footer = document.querySelector("footer") || document.body;
      var all = Array.prototype.slice.call(footer.querySelectorAll("*"));
      for (var i = all.length - 1; i >= 0; i--) {
        var el = all[i];
        if (el.children.length) continue;
        var t = (el.textContent || "").trim();
        if (/Made by Mariam George Karm/.test(t)) return el;
      }
    } catch (e) {}
    return null;
  }

  function moveDots() {
    try {
      var dots = document.getElementById("adminLink");
      var credit = creditEl();
      if (!dots || !credit || !credit.parentNode) return;
      if (dots.getAttribute("data-moved") === "1") {
        if (credit.nextElementSibling !== dots) credit.parentNode.insertBefore(dots, credit.nextSibling);
        return;
      }
      var holder = document.createElement("div");
      holder.id = "dotsHolder";
      holder.style.cssText = "display:block;width:100%;text-align:center;margin:10px 0 2px";
      dots.style.display = "inline-flex";
      dots.style.margin = "0 auto";
      holder.appendChild(dots);
      credit.parentNode.insertBefore(holder, credit.nextSibling);
      dots.setAttribute("data-moved", "1");
    } catch (e) {}
  }

  function apply() {
    try {
      var block = addBlock();
      if (block) block.style.display = isDev() ? "" : "none";
      moveDots();
    } catch (e) {}
  }

  function boot() {
    apply();
    var tries = 0;
    var t = setInterval(function () { apply(); if (++tries > 20) clearInterval(t); }, 400);
    try {
      document.addEventListener("click", function () { setTimeout(apply, 60); }, true);
      var mo = new MutationObserver(function () { apply(); });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] });
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
