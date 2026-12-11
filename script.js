/* Coral Junior & Senior School — site interactions */
(function () {
  "use strict";
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── footer year ── */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ── mobile menu ── */
  var menuBtn = document.getElementById("menuBtn");
  var mobileMenu = document.getElementById("mobileMenu");
  menuBtn.addEventListener("click", function () {
    var open = mobileMenu.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  mobileMenu.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      mobileMenu.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  /* ── hero slideshow ── */
  var slides = Array.prototype.slice.call(document.querySelectorAll(".slide"));
  var dotsBox = document.getElementById("heroDots");
  var caption = document.getElementById("heroCaption");
  var current = 0, timer = null;

  slides.forEach(function (_, i) {
    var b = document.createElement("button");
    b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Show photo " + (i + 1));
    b.addEventListener("click", function () { show(i); restart(); });
    dotsBox.appendChild(b);
  });
  var dots = Array.prototype.slice.call(dotsBox.children);

  function show(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle("is-active", k === current); });
    dots.forEach(function (d, k) { d.classList.toggle("is-active", k === current); });
    var cap = slides[current].querySelector("figcaption");
    caption.textContent = cap ? cap.textContent : "";
  }
  function restart() {
    if (prefersReduced) return;
    if (timer) clearInterval(timer);
    timer = setInterval(function () { show(current + 1); }, 6000);
  }
  document.getElementById("prevSlide").addEventListener("click", function () { show(current - 1); restart(); });
  document.getElementById("nextSlide").addEventListener("click", function () { show(current + 1); restart(); });
  show(0); restart();

  /* ── scroll reveals + counters ── */
  var counted = false;
  function countUp() {
    if (counted) return; counted = true;
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (prefersReduced) { el.textContent = target; return; }
      var start = null;
      function tick(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / 1200, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }
  if ("IntersectionObserver" in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          if (en.target.closest(".stats")) countUp();
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    countUp();
  }

  /* ── gallery filter ── */
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  document.querySelectorAll(".filter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".filter").forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var f = btn.getAttribute("data-filter");
      shots.forEach(function (s) {
        s.classList.toggle("hidden", f !== "all" && s.getAttribute("data-cat") !== f);
      });
    });
  });

  /* ── lightbox ── */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCap = document.getElementById("lightboxCap");
  var lbIndex = 0;
  function visibleShots() { return shots.filter(function (s) { return !s.classList.contains("hidden"); }); }
  function openLb(shot) {
    var vis = visibleShots();
    lbIndex = vis.indexOf(shot);
    renderLb(vis);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("lightboxClose").focus();
  }
  function renderLb(vis) {
    vis = vis || visibleShots();
    lbIndex = (lbIndex + vis.length) % vis.length;
    var img = vis[lbIndex].querySelector("img");
    var cap = vis[lbIndex].querySelector("span");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : img.alt;
  }
  function closeLb() { lightbox.hidden = true; document.body.style.overflow = ""; }
  shots.forEach(function (s) { s.addEventListener("click", function () { openLb(s); }); });
  document.getElementById("lightboxClose").addEventListener("click", closeLb);
  document.getElementById("lightboxPrev").addEventListener("click", function () { lbIndex--; renderLb(); });
  document.getElementById("lightboxNext").addEventListener("click", function () { lbIndex++; renderLb(); });
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") { lbIndex--; renderLb(); }
    if (e.key === "ArrowRight") { lbIndex++; renderLb(); }
  });

  /* ── quotes rotator ── */
  var quotes = [
    { t: "“Senior School pathways here aren’t promises on paper… they are lived experiences in every experiment.”", by: "— The Coral Science Department" },
    { t: "“Every tree we plant is a promise for tomorrow.”", by: "— Coral Green Club, Tree Planting Day" },
    { t: "“It’s a commitment to a sustainable future. Join a school where education grows into action.”", by: "— Patron, Aquaculture & Farming Program" },
    { t: "“We are raising doers, thinkers, and achievers.”", by: "— Coral Sports & Games" },
    { t: "“You deserve a school that sees your potential. Enroll at Coral today.”", by: "— Admissions Office, 2026–2027 Intake" }
  ];
  var qi = 0, qTimer = null;
  var quoteText = document.getElementById("quoteText");
  var quoteBy = document.getElementById("quoteBy");
  var quoteDots = document.getElementById("quoteDots");
  quotes.forEach(function () { quoteDots.appendChild(document.createElement("i")); });
  function showQuote(i) {
    qi = (i + quotes.length) % quotes.length;
    quoteText.textContent = quotes[qi].t;
    quoteBy.textContent = quotes[qi].by;
    Array.prototype.forEach.call(quoteDots.children, function (d, k) {
      d.classList.toggle("is-active", k === qi);
    });
  }
  function restartQuotes() {
    if (prefersReduced) return;
    if (qTimer) clearInterval(qTimer);
    qTimer = setInterval(function () { showQuote(qi + 1); }, 7000);
  }
  document.getElementById("quotePrev").addEventListener("click", function () { showQuote(qi - 1); restartQuotes(); });
  document.getElementById("quoteNext").addEventListener("click", function () { showQuote(qi + 1); restartQuotes(); });
  showQuote(0); restartQuotes();

  /* ── enquiry form → email / WhatsApp ── */
  var form = document.getElementById("enquiryForm");
  var note = document.getElementById("formNote");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var level = form.level.value;
    var msg = form.message.value.trim();
    if (!name || !phone) {
      note.textContent = "Please add your name and phone number so we can reach you.";
      note.classList.add("error");
      return;
    }
    note.classList.remove("error");
    note.textContent = "Asante, " + name.split(" ")[0] + "! Opening your message — we will respond shortly.";
    var body = "Hello Coral Schools,%0D%0A%0D%0AName: " + encodeURIComponent(name) +
      "%0D%0APhone: " + encodeURIComponent(phone) +
      "%0D%0AInterested in: " + encodeURIComponent(level) +
      "%0D%0AMessage: " + encodeURIComponent(msg || "—");
    window.location.href = "mailto:coraljuniorhighschool@gmail.com?subject=" +
      encodeURIComponent("Admission enquiry — " + level) + "&body=" + body;
    form.reset();
  });
})();
