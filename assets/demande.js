// Formulaire du post LinkedIn gratuit (/post-gratuit/, /en/free-post/).
// La réponse s'affiche tout de suite, sans attendre le serveur.
// Les noms des champs restent ceux de la base D1 (functions/api/demande.js) :
//   boutique = profil LinkedIn, ventes = prix d'un service, rachat = fréquence de publication,
//   outil = métier, objectif = objectif.
// Cible : services de 2 000 $ ou plus (ou « je préfère ne pas le dire »). Sinon : message poli.
// Accepté : réponse par courriel sous 24 h ouvrables et post gratuit d'ici 3 jours ouvrables.
// Aucune prise de rendez-vous en ligne : Loïk reçoit une alerte courriel à chaque demande (functions/api/demande.js).
(function () {
  var f = document.getElementById("demande");
  if (!f) return;

  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!f.reportValidity()) return;
    var d = {};
    new FormData(f).forEach(function (val, cle) { d[cle] = String(val).trim(); });

    var resultat = "oui";
    if (d.ventes === "moins-2k") resultat = "prix";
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

  });
})();
