// Enregistre chaque réponse du formulaire du post gratuit (/post-gratuit/ et /en/free-post/)
// dans la base D1 « revendo-demandes » (liaison DB, voir wrangler.toml).
// La réponse au visiteur (on peut vous prendre ou non) est calculée dans la page :
// si l'enregistrement échoue, le visiteur n'est jamais bloqué.
//
// Alerte courriel : à chaque nouvelle demande, un courriel part vers ALERTE_A (voir wrangler.toml)
// par l'API REST de Cloudflare Email Service. Il faut deux secrets dans le projet Pages :
// CF_EMAIL_TOKEN (jeton API avec la permission « Email Sending: Edit ») et CF_ACCOUNT_ID.
// Sans ces secrets, rien ne part et le formulaire fonctionne quand même. L'envoi se fait
// après la réponse au visiteur (waitUntil) : il ne ralentit jamais le formulaire.

const LIMITES = {
  langue: 8, prenom: 80, courriel: 200, boutique: 300, ventes: 30, rachat: 30,
  outil: 30, objectif: 40, resultat: 20, page: 100,
};

const vide = (status) => new Response(null, { status });

export async function onRequestPost({ request, env, waitUntil }) {
  const origine = request.headers.get("Origin");
  if (origine && new URL(origine).host !== new URL(request.url).host) return vide(403);

  let d;
  try { d = await request.json(); } catch { return vide(400); }
  if (!d || typeof d !== "object") return vide(400);
  if (d.site_web) return vide(204); // champ piège : un robot l'a rempli

  const v = {};
  // Retours de ligne et caractères de contrôle retirés : ils ne doivent jamais arriver dans l'objet du courriel d'alerte.
  for (const [cle, max] of Object.entries(LIMITES)) v[cle] = String(d[cle] ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.courriel)) return vide(400);

  if (env.CF_EMAIL_TOKEN && env.CF_ACCOUNT_ID && env.ALERTE_A) waitUntil(alerte(env, v));

  if (!env.DB) return vide(204);
  try {
    await env.DB.prepare(
      "INSERT INTO demandes (langue, prenom, courriel, boutique, ventes, rachat, outil, objectif, resultat, page) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(v.langue, v.prenom, v.courriel, v.boutique, v.ventes, v.rachat, v.outil, v.objectif, v.resultat, v.page).run();
  } catch (e) {
    console.error("demande : enregistrement impossible", e);
    return vide(500);
  }
  return vide(204);
}

export const onRequest = () => vide(405);

// Les colonnes de la base gardent leurs anciens noms ; depuis déc. 2026 (posts LinkedIn) :
// boutique = profil LinkedIn, ventes = prix d'un service, rachat = fréquence de publication, outil = métier.
const ETIQUETTES = {
  ventes: { "moins-2k": "Moins de 2 000 $", "2k-10k": "2 000 $ à 10 000 $", "10k-plus": "Plus de 10 000 $", "ne-pas-dire": "Préfère ne pas le dire" },
  rachat: { jamais: "Presque jamais", parfois: "De temps en temps", "chaque-semaine": "Chaque semaine" },
  outil: { coach: "Coach d'affaires", consultant: "Consultant", agence: "Fondateur d'agence", courtier: "Courtier", comptable: "Comptable ou fiscaliste", avocat: "Avocat ou notaire", autre: "Autre service aux entreprises" },
  objectif: { clients: "Avoir des clients", credibilite: "Être une référence", temps: "Gagner du temps", essayer: "Voir ce que ça donne" },
  resultat: { oui: "ACCEPTÉE : réponse promise sous 24 h ouvrables, post gratuit d'ici 3 jours ouvrables", prix: "Hors cible (services de moins de 2 000 $)" },
};
const lisible = (cle, val) => (ETIQUETTES[cle] && ETIQUETTES[cle][val]) || val || "—";

export async function alerte(env, v) {
  const accepte = v.resultat === "oui";
  const sujet = (accepte ? "Nouvelle demande de post gratuit : " : "Demande hors cible : ") + (v.boutique || v.courriel);
  const lignes = [
    `Résultat : ${lisible("resultat", v.resultat)}`,
    "",
    `Prénom : ${v.prenom || "—"}`,
    `Courriel : ${v.courriel}`,
    `Profil LinkedIn : ${v.boutique || "—"}`,
    `Prix d'un service : ${lisible("ventes", v.ventes)}`,
    `Publie sur LinkedIn : ${lisible("rachat", v.rachat)}`,
    `Métier : ${lisible("outil", v.outil)}`,
    `Objectif : ${lisible("objectif", v.objectif)}`,
    `Langue : ${v.langue || "—"} · Page : ${v.page || "—"}`,
    "",
    accepte ? "À faire : répondre sous 24 h ouvrables, puis envoyer le post gratuit d'ici 3 jours ouvrables." : "Le visiteur a vu le message de refus poli. Rien à faire, sauf si tu veux le relancer.",
    "Répondre à ce courriel écrit directement au client.",
  ];
  try {
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CF_EMAIL_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: { address: env.ALERTE_DE || "alertes@revendo.ca", name: "Site Revendo" },
        to: env.ALERTE_A,
        reply_to: v.courriel,
        subject: sujet,
        text: lignes.join("\n"),
      }),
    });
    const detail = await r.text();
    if (!r.ok) console.error("demande : alerte courriel refusée", r.status, detail);
    return { ok: r.ok, statut: r.status, detail: detail.slice(0, 600) };
  } catch (e) {
    console.error("demande : alerte courriel impossible", e);
    return { ok: false, statut: 0, detail: String(e).slice(0, 300) };
  }
}
