// Formulaire de l'analyse gratuite (/analyse-gratuite/, /en/free-analysis/).
// La réponse s'affiche tout de suite, sans attendre le serveur.
// On peut vous prendre : ventes de 5 000 $ par mois ou plus (ou « je préfère ne pas le dire »)
// ET un produit qui se rachète (oui ou en partie). Sinon : message poli et guide gratuit.
// Accepté : on confirme que l'analyse vidéo arrive par courriel. L'appel Cal.com est proposé, jamais imposé
// (plus de redirection automatique vers l'agenda).
(function () {
  var f = document.getElementById("demande");
  if (!f) return;

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    var d = {};
    new FormData(f).forEach(function (val, cle) { d[cle] = String(val).trim(); });

    var resultat = "oui";
    if (d.ventes === "moins-5k") resultat = "ventes";
    else if (d.rachat === "unique") resultat = "unique";
    d.resultat = resultat;
    d.langue = document.documentElement.lang;
    d.page = location.pathname;

    if (!d.site_web) {
      try {
        fetch("/api/demande", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(d), keepalive: true,
        }).catch(function () {});
      } catch (_) {}
    }

    document.querySelectorAll("[data-prenom]").forEach(function (s) { s.textContent = d.prenom; });
    f.hidden = true;
    var intro = document.getElementById("intro-formulaire");
    if (intro) intro.hidden = true;
    var panneau = document.getElementById("res-" + resultat);
    panneau.hidden = false;
    panneau.focus({ preventScroll: true });
    var haut = panneau.getBoundingClientRect().top + window.scrollY - 110;
    window.scrollTo({ top: Math.max(0, haut), behavior: "auto" });

    if (resultat === "oui") {
      var u = new URL(f.dataset.cal);
      u.searchParams.set("name", d.prenom);
      u.searchParams.set("email", d.courriel);
      u.searchParams.set("notes", (d.langue.indexOf("fr") === 0 ? "Boutique : " : "Store: ") + d.boutique);
      var lien = document.getElementById("lien-cal");
      lien.href = u.toString();
    }
  });
})();
