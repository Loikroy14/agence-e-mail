# revendo.ca

Site d'une page de Revendo, en français (`/`) et en anglais (`/en/`). HTML et CSS statiques, aucune étape de compilation.

## Structure (identité « firme », déc. 2026)

Une page, vouvoiement, un seul bouton (demander l'audit gratuit) :

1. Héros sombre : « Firme de rétention Klaviyo », titre résultat, tableau de bord d'exemple, bande de confiance
2. Engagements chiffrés (des engagements, jamais des résultats inventés)
3. Trois expertises nommées : Automatisations Klaviyo, Campagnes courriel et SMS, Stratégie et analytique de rétention
4. La méthode Délai Réel (Lire, Segmenter, Déclencher, Mesurer). En anglais : True Timing Method
5. Avec qui on travaille : seuil de ventes, « on travaille avec vous si » et « pas le bon choix si »
6. Exemple concret (3 courriels d'une marque fictive)
7. Écosystème : noms d'outils seulement, sans logos. Emplacement des badges en commentaire
8. Démarche : audit gratuit, proposition sur mesure, gestion mensuelle
9. Engagements écrits, fondateur, FAQ, appel final

Les prix ne sont plus publiés (décision de Loïk, 3 déc. 2026) : ils sont présentés à l'appel.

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
- Mettre le lien de réservation dans `RESERVATION` (index.html) et dans `BOOKING` (en/index.html).
- Retirer le bandeau « Brouillon » et la ligne `<meta name="robots" content="noindex">` dans les deux pages.
- Dès qu'on a un vrai témoignage, l'ajouter dans la section « Ce qu'on installe » (commentaire dans le code).

## Pages SEO (déc. 2026)

En plus de l'accueil, des pages en français ciblent les recherches des marques :

- `/agence-klaviyo-quebec/` : agence Klaviyo au Québec (page locale ; le site vise le Canada et les États-Unis)
- `/automatisations-klaviyo/` : flows Klaviyo pour Shopify
- `/retention-shopify/` : rétention client Shopify
- `/audit-klaviyo-gratuit/` : l'offre d'audit gratuit
- `/guides/taux-de-reachat-shopify/` : guide pratique

Chaque nouvelle page : même en-tête et pied de page, ajout dans `sitemap.xml`, lien depuis le pied de page. Même règle des preuves : aucun client, chiffre de résultat ou partenariat qui ne soit réel. Les chiffres d'exemple sont indiqués comme inventés.

## Formulaire de qualification (déc. 2026)

Tous les boutons « Demander mon audit gratuit » mènent à `/demande/` (anglais : `/en/request/`), plus à Cal.com directement.

- Six questions. La réponse s'affiche dans la page dès qu'on soumet (`assets/demande.js`) :
  - **On peut vous prendre** : ventes de 5 000 $ par mois ou plus (ou « je préfère ne pas le dire ») et produit qui se rachète (oui ou en partie). Redirection vers Cal.com après 4 secondes, avec le prénom, le courriel et la boutique déjà remplis.
  - **Moins de 5 000 $** ou **achats uniques** : message poli et lien vers le guide du taux de réachat.
- Chaque réponse est enregistrée par `functions/api/demande.js` dans la base Cloudflare D1 `revendo-demandes` (table `demandes`), branchée dans `wrangler.toml`. Si l'enregistrement échoue, le visiteur n'est jamais bloqué.
- Pour changer le seuil ou les questions : `assets/demande.js` et les deux pages du formulaire.

## Langue automatique (déc. 2026)

Le visiteur voit le site dans la langue de son navigateur, sans rien cliquer (`functions/_middleware.js`) :

- Concerne seulement les pages qui existent dans les deux langues : `/` ↔ `/en/`, `/confidentialite/` ↔ `/en/privacy/`, `/demande/` ↔ `/en/request/`. Les pages SEO en français seulement ne sont jamais redirigées.
- Navigateur en français → version française. En anglais, ou dans une autre langue (espagnol, allemand...) → version anglaise. Sans en-tête de langue, rien ne bouge.
- Les robots (Google, Bing, aperçus de liens) ne sont jamais redirigés : chaque URL garde sa langue, et les balises hreflang relient les deux versions.
- Le bouton « English » / « Français » reste. Dès que le visiteur navigue dans le site, son choix est gardé un an dans le témoin `revendo_langue` (fonctionnel, aucun suivi) et on ne le redirige plus.
- `_routes.json` limite la fonction à ces pages et à `/api/*` : les images, le CSS et les autres pages restent servis directement.
- Nouvelle page traduite : ajouter la paire dans `PAIRES` (middleware), ses deux chemins dans `_routes.json`, et les balises hreflang (fr-CA, en-CA, x-default) dans les deux pages.
