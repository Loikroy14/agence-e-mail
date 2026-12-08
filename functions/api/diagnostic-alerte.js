// Diagnostic de l'alerte courriel : /api/diagnostic-alerte
// Sans paramètre : dit seulement si les réglages sont présents (jamais leur valeur).
// Avec ?compte=<identifiant du compte Cloudflare> : envoie aussi une alerte d'essai à ALERTE_A
// et montre la réponse de Cloudflare, pour savoir exactement ce qui bloque.
import { alerte } from "./demande.js";

export async function onRequestGet({ request, env }) {
  const rapport = {
    jeton_CF_EMAIL_TOKEN: Boolean(env.CF_EMAIL_TOKEN),
    compte_CF_ACCOUNT_ID: Boolean(env.CF_ACCOUNT_ID),
    destinataire_ALERTE_A: env.ALERTE_A || null,
    expediteur_ALERTE_DE: env.ALERTE_DE || null,
  };
  const compte = new URL(request.url).searchParams.get("compte");
  if (compte && env.CF_ACCOUNT_ID && compte.trim() === env.CF_ACCOUNT_ID.trim() && env.CF_EMAIL_TOKEN && env.ALERTE_A) {
    rapport.essai = await alerte(env, {
      prenom: "ESSAI", courriel: env.ALERTE_A.split(",")[0].trim(), boutique: "diagnostic",
      ventes: "", rachat: "", outil: "", objectif: "", resultat: "oui", langue: "", page: "/api/diagnostic-alerte",
    });
  } else if (compte) {
    rapport.essai = "non envoyé : l'identifiant de compte ne correspond pas, ou un réglage manque";
  }
  return new Response(JSON.stringify(rapport, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}

export const onRequest = () => new Response(null, { status: 405 });
