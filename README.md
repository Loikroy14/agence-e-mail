# revendo.ca

Site de Revendo, en français (`/`) et en anglais (`/en/`). HTML et CSS statiques, aucune étape de compilation.

## Structure (refonte « posts LinkedIn », 23 déc. 2026)

Revendo vend un seul service : la rédaction et la gestion de posts LinkedIn pour les entrepreneurs du Québec qui vendent des services B2B (2 000 $ ou plus). 5 posts par semaine dans le ton du client, approuvés par lui, plus les commentaires, les demandes de connexion et les messages privés. 597 $ par mois (CAD), au mois, sans contrat, prix de lancement. Porte d'entrée : un post LinkedIn gratuit.

Appel à l'action unique partout : « Recevoir mon post gratuit » (EN : « Get my free post »), vers `/post-gratuit/` (EN : `/en/free-post/`).

Règle des preuves : n'afficher un témoignage, un résultat client ou un chiffre que s'il est réel. Les exemples sont indiqués comme fictifs. La méthode interne de rédaction n'apparaît jamais sur le site.

Pages :
- `/` ↔ `/en/` : accueil (héros, problème, étapes, offre et prix, pour qui, preuve, engagements, fondateur, en bref, FAQ, appel final)
- `/redaction-posts-linkedin/` ↔ `/en/linkedin-ghostwriting/` : le détail du service (inclus, semaine type, sujets, comparaison, FAQ)
- `/post-gratuit/` ↔ `/en/free-post/` : le formulaire du post gratuit
- `/confidentialite/` ↔ `/en/privacy/`

Les anciennes pages Shopify et Klaviyo (analyse gratuite, agence Klaviyo, automatisations, rétention, guide, comparatif, en français et en anglais) redirigent en 301 vers la page actuelle la plus proche (`REDIRECTIONS` dans `functions/_middleware.js`, car Cloudflare Pages n'applique pas `_redirects` aux routes servies par une fonction). Ne jamais retirer ces redirections.

## Formulaire du post gratuit

- Six questions. La réponse s'affiche dans la page dès qu'on soumet (`assets/demande.js`) :
  - **Accepté** : services de 2 000 $ ou plus (ou « je préfère ne pas le dire »). Message : réponse sous 24 h ouvrables, post d'ici 3 jours ouvrables.
  - **Moins de 2 000 $** : message poli.
- Les champs gardent les noms des colonnes de la base D1 `revendo-demandes` (table `demandes`) : `boutique` = profil LinkedIn, `ventes` = prix d'un service, `rachat` = fréquence de publication, `outil` = métier, `objectif` = objectif. Enregistrement par `functions/api/demande.js` ; si l'enregistrement échoue, le visiteur n'est jamais bloqué.
- **Alerte courriel** : à chaque demande, `functions/api/demande.js` envoie un résumé à `ALERTE_A` (dans `wrangler.toml`, `info@revendo.ca` par défaut) par l'API REST de Cloudflare Email Service. Répondre à l'alerte écrit directement au client. Réglage à faire une fois dans Cloudflare :
  1. **Email Service > Email Sending > Onboard Domain** : choisir `revendo.ca`. Cloudflare ajoute ses enregistrements sur le sous-domaine `cf-bounce` (SPF, DKIM) et un DMARC ; les MX de Zoho ne sont pas touchés.
  2. **Mon profil > API Tokens > Create Token** : permission de compte « Email Sending: Edit ».
  3. Projet Pages `agence-e-mail` **> Settings > Variables and Secrets** (Production) : ajouter les secrets `CF_EMAIL_TOKEN` (le jeton) et `CF_ACCOUNT_ID` (l'identifiant du compte), puis redéployer.
  - Email Sending vers une adresse quelconque demande le forfait Workers Paid (5 $ US par mois). Si le tableau de bord le demande, c'est ce forfait, ou ajouter `info@revendo.ca` comme adresse de destination vérifiée.
  - Sans ces secrets, aucune alerte ne part, mais le formulaire et la base D1 fonctionnent. En cas d'échec, l'erreur est dans les journaux de la fonction.

## Langue automatique (déc. 2026)

Le visiteur voit le site dans la langue de son navigateur, sans rien cliquer (`functions/_middleware.js`) :

- Concerne seulement les pages qui existent dans les deux langues : `/` ↔ `/en/`, `/confidentialite/` ↔ `/en/privacy/`, `/redaction-posts-linkedin/` ↔ `/en/linkedin-ghostwriting/`, `/post-gratuit/` ↔ `/en/free-post/`.
- Navigateur en français → version française. En anglais, ou dans une autre langue (espagnol, allemand...) → version anglaise. Sans en-tête de langue, rien ne bouge.
- Les robots (Google, Bing, aperçus de liens) ne sont jamais redirigés : chaque URL garde sa langue, et les balises hreflang relient les deux versions.
- Le bouton « English » / « Français » reste. Dès que le visiteur navigue dans le site, son choix est gardé un an dans le témoin `revendo_langue` (fonctionnel, aucun suivi) et on ne le redirige plus.
- `_routes.json` limite la fonction à ces pages et à `/api/*` : les images, le CSS et les autres pages restent servis directement.
- Nouvelle page traduite : ajouter la paire dans `PAIRES` (middleware), ses deux chemins dans `_routes.json`, et les balises hreflang (fr-CA, en-CA, x-default) dans les deux pages.
