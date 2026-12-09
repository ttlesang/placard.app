# Placard

Placard sait ce qu'il y a chez toi, te dit quoi racheter et quoi cuisiner ce soir avec ce que tu as déjà.

Application mobile iOS et Android, gratuite, sans publicité et sans pistage. Les données restent sur le téléphone.

## Les trois onglets

- **Le placard** : l'inventaire de la maison, rangé par frigo, épicerie, et fruits et légumes. Des alertes discrètes signalent ce qui est « à finir jeudi » ou « bientôt vide ».
- **Le cabas** : la liste de courses. Ce qui est fini y arrive tout seul, on coche en magasin, et ce qui est acheté retourne au placard.
- **Ce soir ?** : des idées de plats faites d'abord avec ce que tu as, en priorité les produits à finir.

## Principes

- **Local d'abord.** Aucun compte, aucun serveur : tout est stocké dans une base SQLite sur le téléphone. Le schéma prévoit déjà les comptes et les foyers partagés pour plus tard.
- **L'IA de l'utilisateur, pas la nôtre.** Les idées de recettes viendront du modèle intégré au téléphone (Apple Foundation Models, Gemini Nano). À défaut, Placard prépare une demande à envoyer à l'assistant de son choix. Placard ne voit jamais ces données.
- **Catalogue ouvert.** La recherche de produits et le scan s'appuieront sur [Open Food Facts](https://world.openfoodfacts.org/), avec la possibilité de créer ses propres produits.

## État

En développement. Disponible : les trois onglets, la base locale, la recherche de produits (produits déjà connus puis Open Food Facts), le scan du code-barres, la création de produits perso et les pictos par aliment.

## Stack

- [Expo](https://expo.dev/) (SDK 58), React Native, TypeScript
- Expo Router avec onglets natifs
- expo-sqlite pour la base locale, migrations versionnées par `PRAGMA user_version`
- expo-camera pour le scan des codes-barres
- Pictos au trait [Lucide](https://lucide.dev/) (licence ISC)
- Jest (`jest-expo`) pour les tests

## Démarrer

```bash
npm install
npx expo start
```

L'application utilise des modules natifs : pour la lancer sur un appareil, utiliser un build de développement (`npx expo run:ios`, `npx expo run:android` ou `eas build --profile development`).

## Vérifications

```bash
npm run typecheck
npm run lint
npm test
```

## Structure

```
src/
  app/          écrans (Expo Router) : placard, cabas, ce soir
  components/   composants d'interface
  constants/    couleurs et espacements
  db/           schéma, migrations et requêtes SQLite
  domain/       règles métier sans dépendance à l'interface (alertes…)
  hooks/        hooks React
  services/     accès aux services externes (Open Food Facts)
```

## Données

Les informations produits viennent d'[Open Food Facts](https://world.openfoodfacts.org/), base de données ouverte publiée sous licence [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Les produits consultés sont gardés sur le téléphone pour fonctionner hors ligne.

## Licence

[MIT](LICENSE)
