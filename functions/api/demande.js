// Enregistre chaque réponse du formulaire de qualification (/analyse-gratuite/ et /en/free-analysis/)
// dans la base D1 « revendo-demandes » (liaison DB, voir wrangler.toml).
// La réponse au visiteur (on peut vous prendre ou non) est calculée dans la page :
// si l'enregistrement échoue, le visiteur n'est jamais bloqué.

const LIMITES = {
  langue: 8, prenom: 80, courriel: 200, boutique: 300, ventes: 30, rachat: 30,
  outil: 30, objectif: 40, resultat: 20, page: 100,
};

const vide = (status) => new Response(null, { status });

export async function onRequestPost({ request, env }) {
  const origine = request.headers.get("Origin");
  if (origine && new URL(origine).host !== new URL(request.url).host) return vide(403);

  let d;
  try { d = await request.json(); } catch { return vide(400); }
  if (!d || typeof d !== "object") return vide(400);
  if (d.site_web) return vide(204); // champ piège : un robot l'a rempli

  const v = {};
  for (const [cle, max] of Object.entries(LIMITES)) v[cle] = String(d[cle] ?? "").trim().slice(0, max);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.courriel)) return vide(400);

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
