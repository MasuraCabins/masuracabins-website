// Saison-Umschalter, Handy-Menü, Newsletter-Hinweis
(function () {
  var root = document.documentElement;

  function setSeason(s, save) {
    root.setAttribute("data-season", s);
    document.querySelectorAll("[data-set-season]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-season") === s));
    });
    if (save) { try { sessionStorage.setItem("saison", s); } catch (e) {} }
  }
  setSeason(root.getAttribute("data-season") || "winter", false);
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-set-season]");
    if (b) setSeason(b.getAttribute("data-set-season"), true);
  });

  var burger = document.querySelector(".burger");
  var nav = document.getElementById("mobile-nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    });
  }

  document.querySelectorAll("form[data-nl-pending]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var m = f.querySelector(".nl-msg");
      if (m) m.hidden = false;
    });
  });


  // Bildergalerie mit Großansicht
  document.querySelectorAll("[data-galerie]").forEach(function (g) {
    var dlg = g.nextElementSibling;
    if (!dlg || !dlg.showModal) return;
    var links = Array.prototype.slice.call(g.querySelectorAll("a"));
    var img = dlg.querySelector("img"), cap = dlg.querySelector(".lb-cap"), i = 0;
    function show(n) {
      i = (n + links.length) % links.length;
      img.src = links[i].href; img.alt = links[i].querySelector("img").alt; cap.textContent = img.alt;
    }
    links.forEach(function (a, n) {
      a.addEventListener("click", function (e) { e.preventDefault(); show(n); dlg.showModal(); });
    });
    dlg.querySelector(".lb-close").onclick = function () { dlg.close(); };
    dlg.querySelector(".lb-prev").onclick = function () { show(i - 1); };
    dlg.querySelector(".lb-next").onclick = function () { show(i + 1); };
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
    var x0 = null;
    dlg.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1); x0 = null;
    });
  });

  // E-Mail-Links zusammensetzen (Schutz vor Spam-Sammlern)
  document.querySelectorAll(".js-mail").forEach(function (a) {
    var m = a.getAttribute("data-u") + "@" + a.getAttribute("data-d").split("").reverse().join("");
    a.href = "mailto:" + m; a.textContent = m;
  });
})();

/* Buchungsleiste: frühestes Datum heute, Abreise mindestens 1 Nacht nach Anreise (Vorschlag 3 Nächte) */
(function () {
  var f = document.querySelector(".book-bar"); if (!f) return;
  var a = f.querySelector("[name=arrivalDate]"), d = f.querySelector("[name=departureDate]");
  function iso(x) { return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  function plus(s, n) { var x = new Date(s + "T12:00:00"); x.setDate(x.getDate() + n); return iso(x); }
  a.min = iso(new Date()); d.min = plus(a.min, 1);
  a.addEventListener("change", function () {
    if (!a.value) return;
    d.min = plus(a.value, 1);
    if (!d.value || d.value <= a.value) d.value = plus(a.value, 3);
  });
})();
