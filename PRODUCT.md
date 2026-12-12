# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Priorité : Renaud et ses proches ; ensuite, toute personne qui arrive par un lien. L'application doit se comprendre sans explication de la part de Renaud.

Des joueurs de Minecraft qui notent les lieux d'un monde, souvent à côté du jeu.

## Product Purpose

Une carte interactive d'un monde Minecraft : lieux, chemins et zones dans les trois dimensions.

## Positioning

Une carte que le joueur annote lui-même, partageable par code ou en lecture seule, sans lire les fichiers du monde.

## Operating Context

Consultée sur un second écran ou un téléphone pendant le jeu ; recherche par nom ou coordonnées.

## Capabilities and Constraints

- Overworld, Nether, End ; lieux catégorisés et liés, portails, chemins, zones, grille, annuler/rétablir, historique local, import/export, URL partageable.
- Sans compilation ni framework (Leaflet), GitHub Pages ; synchronisation et lien en lecture seule via un Worker Cloudflare.
- Les textures d'items appartiennent à Mojang et ne sont pas dans le dépôt. Le fond ne doit pas pouvoir passer pour une vraie carte du monde. Non affilié à Mojang ou Chunkbase.

## Brand Commitments

- Nom : MineCarte.
- Fait partie d'une seule famille douzeEnsemble, reconnaissable d'un produit à l'autre.
- La référence est l'identité actuelle du site douzeensemble.fr (dépôt `Website`) : monogramme, orange de marque, police Bricolage Grotesque auto-hébergée. L'application s'aligne dessus au fil des chantiers ; son apparence actuelle n'est pas forcément conforme.
- Interface en français.

## Evidence on Hand

- Captures dans `Website/realisations/minecarte/`, page de présentation sur douzeensemble.fr.
- Aucun témoignage, chiffre d'usage ou retour utilisateur disponible : ne pas en inventer.

## Product Principles

1. La carte d'abord, les panneaux ensuite.
2. Ne jamais perdre une saisie ni le travail des autres.
3. Coordonnées exactes et lisibles partout.
4. Utilisable au doigt comme à la souris.

## Accessibility & Inclusion

Cible : WCAG 2.2 AA. axe-core tourne dans les tests e2e.

Aucun réglage d'accessibilité dédié repéré dans le code. Une carte graphique demande des équivalents par liste et recherche.
