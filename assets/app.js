(function () {
  "use strict";
  var cfg = window.KCS_CONFIG || {};

  /* Checkout slot: real link only when the owner configures one. */
  document.querySelectorAll("[data-checkout]").forEach(function (el) {
    if (cfg.CHECKOUT_URL) {
      el.setAttribute("href", cfg.CHECKOUT_URL);
      el.removeAttribute("aria-disabled");
      el.textContent = "Buy now — $69.00";
    } else {
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        var note = document.querySelector("[data-checkout-note]");
        if (note) {
          note.hidden = false;
          note.textContent = "Checkout opening soon — follow @keycryptosafe on Instagram, TikTok or X for the launch announcement. No payment is taken on this page yet.";
          note.focus({ preventScroll: false });
        }
      });
    }
  });

  /* Contact slot: only shown once a verified mailbox exists. */
  document.querySelectorAll("[data-contact]").forEach(function (el) {
    if (cfg.CONTACT_EMAIL) {
      el.hidden = false;
      var a = el.querySelector("a");
      if (a) { a.href = "mailto:" + cfg.CONTACT_EMAIL; a.textContent = cfg.CONTACT_EMAIL; }
    }
  });

  /* FAQ accordion: native <details> works without JS; this keeps one open. */
  var faqs = document.querySelectorAll("details.faq");
  faqs.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* Product gallery */
  var main = document.querySelector("[data-gallery-main]");
  if (main) {
    document.querySelectorAll("[data-gallery-thumb]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        main.src = btn.getAttribute("data-full");
        main.srcset = btn.getAttribute("data-srcset") || "";
        var src = document.querySelector("[data-gallery-source]");
        if (src) src.srcset = btn.getAttribute("data-srcset") || "";
        main.alt = btn.getAttribute("data-alt") || main.alt;
        document.querySelectorAll("[data-gallery-thumb]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
      });
    });
  }

  /* Setup checklist progress + copy */
  var boxes = document.querySelectorAll("[data-checklist] input[type=checkbox]");
  var out = document.querySelector("[data-checklist-count]");
  function updateCount() {
    if (!out) return;
    var done = Array.prototype.filter.call(boxes, function (b) { return b.checked; }).length;
    out.textContent = done + " of " + boxes.length + " done";
  }
  try {
    var saved = JSON.parse(localStorage.getItem("kcs-checklist") || "[]");
    boxes.forEach(function (b, i) { b.checked = !!saved[i]; });
  } catch (e) {}
  boxes.forEach(function (b) { b.addEventListener("change", function () {
    updateCount();
    try { localStorage.setItem("kcs-checklist", JSON.stringify(
      Array.prototype.map.call(boxes, function (x) { return x.checked; }))); } catch (e) {}
  }); });
  updateCount();
  var copyBtn = document.querySelector("[data-copy-checklist]");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var lines = ["KeyCryptoSafe setup checklist"];
    document.querySelectorAll("[data-checklist] label").forEach(function (l) {
      lines.push((l.querySelector("input").checked ? "[x] " : "[ ] ") + l.textContent.trim());
    });
    var text = lines.join("\n");
    function done() { copyBtn.textContent = "Copied"; setTimeout(function () { copyBtn.textContent = "Copy checklist"; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, done);
    else done();
  });

  /* Share */
  document.querySelectorAll("[data-share]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var data = { title: document.title, text: "Key CryptoSafe — encrypted offline USB storage for crypto seed phrases and keys.", url: location.href };
      if (navigator.share) navigator.share(data).catch(function () {});
      else if (navigator.clipboard) {
        navigator.clipboard.writeText(location.href).then(function () {
          btn.textContent = "Link copied";
          var st = document.querySelector("[data-share-status]");
          if (st) st.textContent = "Link copied to clipboard.";
          setTimeout(function () { btn.textContent = "Share"; }, 2000);
        });
      }
    });
  });

  /* Install prompt (PWA) */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e;
    document.querySelectorAll("[data-install]").forEach(function (b) { b.hidden = false; });
  });
  document.querySelectorAll("[data-install]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
    });
  });

  /* Service worker: network-first, offline fallback (see sw.js) */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();

/* VoiceFlow chat widget loader (2026-12-18) */
(function(){if(window.__vfChatLoader)return;window.__vfChatLoader=true;var s=document.createElement("script");s.src="/assets/chat-widget.js?v=1";s.defer=true;(document.body||document.documentElement).appendChild(s);})();
