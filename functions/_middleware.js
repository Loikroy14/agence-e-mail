// Langue automatique : un visiteur arrive sur revendo.ca et voit le site dans la langue de son navigateur.
//
// Règles (dans l'ordre) :
// 1. Seules les pages qui existent dans les deux langues sont concernées (PAIRES ci-dessous).
//    Une page sans traduction ne bouge jamais.
// 2. Les robots (Google, Bing, aperçus de liens...) ne sont jamais redirigés : ils voient chaque URL telle quelle,
//    et les balises hreflang leur disent quelle est la version de l'autre langue.
// 3. Le choix du visiteur gagne toujours : dès qu'il navigue dans le site (y compris avec le bouton
//    « English » / « Français »), sa langue est gardée dans un témoin « revendo_langue » et on ne le redirige plus.
// 4. Sinon, on lit l'en-tête Accept-Language du navigateur : français → pages françaises, anglais (ou toute
//    autre langue) → pages anglaises. Sans en-tête, on ne touche à rien.
//
// Redirection temporaire (302), jamais mise en cache, pour que chaque URL garde sa propre langue aux yeux de Google.

const PAIRES = [
  ["/", "/en/"],
  ["/confidentialite/", "/en/privacy/"],
  ["/agence-klaviyo-quebec/", "/en/klaviyo-agency/"],
  ["/automatisations-klaviyo/", "/en/klaviyo-flows/"],
  ["/retention-shopify/", "/en/shopify-retention/"],
  ["/analyse-gratuite/", "/en/free-analysis/"],
  ["/guides/taux-de-reachat-shopify/", "/en/guides/shopify-repeat-purchase-rate/"],
  ["/comparatifs/klaviyo-vs-omnisend/", "/en/comparisons/klaviyo-vs-omnisend/"],
];

// Anciennes adresses fusionnées dans la page « Analyse gratuite » (déc. 2026) : redirection permanente (301).
// Elles sont gérées ici parce que Cloudflare Pages n'applique pas le fichier _redirects aux routes servies par une fonction.
const REDIRECTIONS = new Map([
  ["/demande/", "/analyse-gratuite/"],
  ["/audit-klaviyo-gratuit/", "/analyse-gratuite/"],
  ["/en/request/", "/en/free-analysis/"],
  ["/en/free-klaviyo-audit/", "/en/free-analysis/"],
]);

const VERS_EN = new Map(PAIRES.map(([fr, en]) => [fr, en]));
const VERS_FR = new Map(PAIRES.map(([fr, en]) => [en, fr]));

const TEMOIN = "revendo_langue";
const UN_AN = 60 * 60 * 24 * 365;

// Les assistants IA (ChatGPT-User, Perplexity-User, Claude-User...) n'ont pas toujours « bot » dans leur nom :
// on les nomme pour qu'ils voient chaque page dans sa propre langue, sans redirection.
const ROBOTS = /bot|crawl|spider|chatgpt|openai|oai-|perplexity|claude|anthropic|mistral|cohere|gemini|duckassist|meta-externalagent|slurp|mediapartners|facebookexternalhit|facebot|embedly|preview|lighthouse|headless|pagespeed|validator|curl|wget|python|monitor/i;

// Langue préférée parmi fr et en, selon Accept-Language. null si l'en-tête est absent.
export function languePreferee(entete) {
  if (!entete || !entete.trim()) return null;
  let meilleure = null;
  let meilleurQ = -1;
  let rang = 0;
  for (const morceau of entete.split(",")) {
    const [etiquette, ...params] = morceau.trim().toLowerCase().split(";");
    const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const q = qParam ? parseFloat(qParam.slice(2)) : 1;
    const code = etiquette.trim().slice(0, 2);
    rang++;
    if (!(q > 0) || (code !== "fr" && code !== "en")) continue;
    // À q égal, la première langue listée gagne.
    if (q > meilleurQ) { meilleure = code; meilleurQ = q; }
  }
  // Ni français ni anglais (ex. espagnol, allemand) : l'anglais est le meilleur choix.
  return meilleure || (rang > 0 ? "en" : null);
}

function lireTemoin(request) {
  const cookies = request.headers.get("Cookie") || "";
  const m = cookies.match(/(?:^|;\s*)revendo_langue=(fr|en)\b/);
  return m ? m[1] : null;
}

function memeSite(request, url) {
  const ref = request.headers.get("Referer");
  if (!ref) return false;
  try { return new URL(ref).host === url.host; } catch { return false; }
}

function normaliser(chemin) {
  if (chemin.endsWith("/index.html")) chemin = chemin.slice(0, -"index.html".length);
  return chemin.endsWith("/") ? chemin : chemin + "/";
}

function avecVary(reponse) {
  const r = new Response(reponse.body, reponse);
  r.headers.append("Vary", "Accept-Language, Cookie");
  return r;
}

export async function onRequest(context) {
  const { request, next } = context;
  if (request.method !== "GET" && request.method !== "HEAD") return next();

  const url = new URL(request.url);
  const chemin = normaliser(url.pathname);

  const nouvelle = REDIRECTIONS.get(chemin);
  if (nouvelle) {
    return new Response(null, { status: 301, headers: { Location: nouvelle + url.search } });
  }
  const langueDeLaPage = VERS_EN.has(chemin) ? "fr" : VERS_FR.has(chemin) ? "en" : null;
  if (!langueDeLaPage) return next();

  // Le visiteur navigue déjà dans le site : il a choisi cette langue (bouton de langue compris). On la retient.
  if (memeSite(request, url)) {
    const reponse = avecVary(await next());
    reponse.headers.append("Set-Cookie", `${TEMOIN}=${langueDeLaPage}; Path=/; Max-Age=${UN_AN}; SameSite=Lax; Secure`);
    return reponse;
  }

  const ua = request.headers.get("User-Agent") || "";
  const voulue = lireTemoin(request) || (ROBOTS.test(ua) ? null : languePreferee(request.headers.get("Accept-Language")));

  if (!voulue || voulue === langueDeLaPage) return avecVary(await next());

  const cible = (voulue === "en" ? VERS_EN : VERS_FR).get(chemin);
  return new Response(null, {
    status: 302,
    headers: {
      Location: cible + url.search,
      Vary: "Accept-Language, Cookie",
      "Cache-Control": "private, no-store",
    },
  });
}
