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

})();
