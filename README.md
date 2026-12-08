# revendo.ca

Site d'une page de Revendo, en français (`/`) et en anglais (`/en/`). HTML et CSS statiques, aucune étape de compilation.

## Structure (restructuration « analyse gratuite », 7 déc. 2026)

Modèle d'affaires : aucun forfait affiché. Le client demande une analyse gratuite, Revendo analyse la boutique, puis présente une proposition sur mesure (services, livrables, délais, prix ; projet ponctuel, gestion mensuelle ou les deux). Les forfaits internes ne doivent jamais apparaître sur le site.

Appel à l'action unique partout : « Obtenir mon analyse gratuite » (EN : « Get my free analysis »), qui mène à `/analyse-gratuite/` (EN : `/en/free-analysis/`). Navigation identique sur toutes les pages : Services, Notre approche, Guide, FAQ, plus le bouton.

Accueil, dans l'ordre :

1. Héros : ce que fait Revendo, l'analyse gratuite, exemple d'analyse de boutique (marque fictive), badges
2. Le problème (3 constats fréquents)
3. Notre approche : les 5 étapes (demande, analyse, constats en vidéo, proposition, décision) et un bouton
4. Pourquoi c'est différent : offre à forfaits contre approche Revendo
5. Services (3 expertises) et les 3 façons de travailler (ponctuel, mensuel, les deux)
6. Méthode Délai Réel (EN : True Timing Method)
7. Avec qui on travaille, exemple concret, écosystème, engagements, fondateur, FAQ, appel final

Règle des preuves : n'afficher un logo client, un témoignage, un chiffre de résultat ou un badge (Klaviyo, Shopify) que s'il est réel et obtenu. Le badge de niveau Shopify n'est permis qu'à partir du niveau Silver confirmé.

Couleurs tirées du logo : nuit `#0E1C17`, vert forêt `#14261F`, vert du logo `#2F6B4F`, accent sur fond sombre `#4FBF85`. Une seule police : Inter.

## Voir le site en local

```
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000.

## À faire avant la mise en ligne

- Remplacer tout ce qui est surligné en jaune, dans les 4 pages (accueil et politique de confidentialité, FR et EN) : garantie, ton histoire et ta photo, nom légal, NEQ, adresse postale, courriel, fournisseurs.
- Faire relire la politique de confidentialité par un juriste.
- Ne pas ajouter de Google Analytics, de pixel Meta ou de polices Google sans mettre à jour la politique (le site affirme n'utiliser aucun témoin ni outil de suivi).
- Retirer le bandeau « Brouillon » et la ligne `<meta name="robots" content="noindex">` dans les deux pages.
- Dès qu'on a un vrai témoignage, l'ajouter dans la section « Ce qu'on installe » (commentaire dans le code).

## Pages SEO (déc. 2026)

En plus de l'accueil, des pages en français ciblent les recherches des marques :

- `/agence-klaviyo-quebec/` : agence Klaviyo au Québec (page locale ; le site vise le Canada et les États-Unis)
- `/automatisations-klaviyo/` : flows Klaviyo pour Shopify
- `/retention-shopify/` : rétention client Shopify
- `/analyse-gratuite/` : l'analyse gratuite, avec le formulaire (remplace `/audit-klaviyo-gratuit/` et `/demande/`, redirigées en 301)
- `/guides/taux-de-reachat-shopify/` : guide pratique

Chaque nouvelle page : même en-tête et pied de page, ajout dans `sitemap.xml`, lien depuis le pied de page. Même règle des preuves : aucun client, chiffre de résultat ou partenariat qui ne soit réel. Les chiffres d'exemple sont indiqués comme inventés.

## Formulaire de l'analyse gratuite (déc. 2026)

Le formulaire est dans la page `/analyse-gratuite/` (anglais : `/en/free-analysis/`), juste sous le héros. Les anciennes adresses `/demande/`, `/audit-klaviyo-gratuit/`, `/en/request/` et `/en/free-klaviyo-audit/` redirigent en 301 (dans `functions/_middleware.js`, car Cloudflare Pages n'applique pas `_redirects` aux routes servies par une fonction).

- Six questions. La réponse s'affiche dans la page dès qu'on soumet (`assets/demande.js`) :
  - **On peut vous prendre** : ventes de 5 000 $ par mois ou plus (ou « je préfère ne pas le dire ») et produit qui se rachète (oui ou en partie). Message : réponse par courriel sous 24 h ouvrables, puis vidéo d'analyse d'ici 3 jours ouvrables. Aucune prise de rendez-vous en ligne (Cal.com retiré en déc. 2026).
  - **Moins de 5 000 $** ou **achats uniques** : message poli et lien vers le guide du taux de réachat.
- Chaque réponse est enregistrée par `functions/api/demande.js` dans la base Cloudflare D1 `revendo-demandes` (table `demandes`). Si l'enregistrement échoue, le visiteur n'est jamais bloqué.
- **Alerte courriel** : à chaque demande, `functions/api/demande.js` envoie un résumé à `ALERTE_A` (dans `wrangler.toml`, `info@revendo.ca` par défaut) par l'API REST de Cloudflare Email Service. Répondre à l'alerte écrit directement au client. Réglage à faire une fois dans Cloudflare :
  1. **Email Service > Email Sending > Onboard Domain** : choisir `revendo.ca`. Cloudflare ajoute ses enregistrements sur le sous-domaine `cf-bounce` (SPF, DKIM) et un DMARC ; les MX de Zoho ne sont pas touchés.
  2. **Mon profil > API Tokens > Create Token** : permission de compte « Email Sending: Edit ».
  3. Projet Pages `agence-e-mail` **> Settings > Variables and Secrets** (Production) : ajouter les secrets `CF_EMAIL_TOKEN` (le jeton) et `CF_ACCOUNT_ID` (l'identifiant du compte), puis redéployer.
  - Email Sending vers une adresse quelconque demande le forfait Workers Paid (5 $ US par mois). Si le tableau de bord le demande, c'est ce forfait, ou ajouter `info@revendo.ca` comme adresse de destination vérifiée.
  - Sans ces secrets, aucune alerte ne part, mais le formulaire et la base D1 fonctionnent. En cas d'échec, l'erreur est dans les journaux de la fonction.
  - Prix des pages : projets à partir de 790 $, gestion mensuelle à partir de 890 $ par mois (prix de départ, pas de forfaits).

## Langue automatique (déc. 2026)

Le visiteur voit le site dans la langue de son navigateur, sans rien cliquer (`functions/_middleware.js`) :

- Concerne seulement les pages qui existent dans les deux langues : `/` ↔ `/en/`, `/confidentialite/` ↔ `/en/privacy/`, `/analyse-gratuite/` ↔ `/en/free-analysis/`. Les pages SEO en français seulement ne sont jamais redirigées.
- Navigateur en français → version française. En anglais, ou dans une autre langue (espagnol, allemand...) → version anglaise. Sans en-tête de langue, rien ne bouge.
- Les robots (Google, Bing, aperçus de liens) ne sont jamais redirigés : chaque URL garde sa langue, et les balises hreflang relient les deux versions.
- Le bouton « English » / « Français » reste. Dès que le visiteur navigue dans le site, son choix est gardé un an dans le témoin `revendo_langue` (fonctionnel, aucun suivi) et on ne le redirige plus.
- `_routes.json` limite la fonction à ces pages et à `/api/*` : les images, le CSS et les autres pages restent servis directement.
- Nouvelle page traduite : ajouter la paire dans `PAIRES` (middleware), ses deux chemins dans `_routes.json`, et les balises hreflang (fr-CA, en-CA, x-default) dans les deux pages.
