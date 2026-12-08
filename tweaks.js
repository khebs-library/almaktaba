/* مكتبتي — لمسات صغيرة (tweaks.js)
   ملف تعديلات بيتحمّل آخر حاجة، عشان أي طلب صغير في الشكل يتعمل هنا
   من غير ما نلمس app.js. كل حاجة جوّاه دفاعية: لو العنصر مش موجود، مايعملش حاجة. */
(function () {
  "use strict";

  function vis(el) {
    try { if (el && el.checkVisibility) return el.checkVisibility(); } catch (e) {}
    if (!el) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function isDev() {
    try {
      if (document.body && /(^|\s)(admin|dev|devmode)(\s|$)/.test(document.body.className || "")) return true;
      if (vis(document.getElementById("adminOut"))) return true;
      if (vis(document.getElementById("statsBtn"))) return true;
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
        var h0 = document.getElementById("dotsHolder");
        var f0 = document.querySelector("footer");
        if (h0 && f0 && f0.lastElementChild !== h0) f0.appendChild(h0);
        if (h0 && dots.parentElement !== h0) h0.appendChild(dots);
        alignDots(h0, credit);
        return;
      }
      var footer = document.querySelector("footer");
      var holder = document.getElementById("dotsHolder");
      if (!holder) {
        holder = document.createElement("div");
        holder.id = "dotsHolder";
      }
      holder.style.cssText = "display:block;width:100%;text-align:center;margin:6px 0 0;clear:both";
      dots.style.display = "inline-flex";
      dots.style.margin = "0 auto";
      holder.appendChild(dots);
      if (footer && footer.lastElementChild !== holder) footer.appendChild(holder);
      dots.setAttribute("data-moved", "1");
      alignDots(holder, credit);
    } catch (e) {}
  }

  function alignDots(holder, credit) {
    try {
      if (!holder || !credit) return;
      var rg = document.createRange(); rg.selectNodeContents(credit);
      var cr = rg.getBoundingClientRect();
      if (!cr.width) return;
      var w = Math.ceil(cr.width);
      var cur = parseFloat(holder.style.marginLeft) || 0;
      var hl = holder.getBoundingClientRect().left - cur;
      var want = Math.round(cr.left - hl);
      if (holder.style.direction !== "ltr") holder.style.direction = "ltr";
      if (holder.style.width !== w + "px") holder.style.width = w + "px";
      if (Math.abs(want - cur) > 1) holder.style.marginLeft = want + "px";
    } catch (e) {}
  }

  function fixCredit() {
    try {
      var footer = document.querySelector("footer");
      if (!footer) return;
      var all = Array.prototype.slice.call(footer.querySelectorAll("*"));
      for (var i = 0; i < all.length; i++) {
        var el = all[i];
        if (el.children.length) continue;
        var t = el.textContent || "";
        if (t.indexOf("Made by") === -1) continue;
        var fixed = t.replace(/(Made by\s*)+/g, "Made by ").replace(/\s+/g, " ").trim();
        if (fixed !== t.trim()) el.textContent = fixed;
      }
    } catch (e) {}
  }

  function homeOnly() {
    try {
      var footer = document.querySelector("footer");
      if (!footer) return;
      var home = document.getElementById("homeView");
      var other = ["authorView", "bookView"].some(function (id) {
        var el = document.getElementById(id);
        return el && vis(el);
      });
      var inSection = /(^|\s)in-section(\s|$)/.test(document.body.className || "");
      var show = (!home || vis(home)) && !other && !inSection;
      footer.style.display = show ? "" : "none";
    } catch (e) {}
  }

  function apply() {
    try {
      var block = addBlock();
      if (block) block.style.display = isDev() ? "" : "none";
      moveDots();
      fixCredit();
      homeOnly();
    } catch (e) {}
  }

  function boot() {
    apply();
    setInterval(function () { apply(); }, 1200);
    try {
      document.addEventListener("click", function () { setTimeout(apply, 60); }, true);
      var mo = new MutationObserver(function () { apply(); });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "hidden"] });
    } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
