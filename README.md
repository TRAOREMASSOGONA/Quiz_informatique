# 💻 Quiz Informatique

## 1. Présentation du projet

**Quiz Informatique** est une application web interactive permettant aux utilisateurs de tester et d'améliorer leurs connaissances en informatique à travers des questionnaires à choix multiples (QCM).

L'application propose deux thèmes :
- **Algorithmique**
- **Réseaux informatiques**

Chaque partie comporte 10 questions sélectionnées aléatoirement parmi les questions disponibles dans le thème choisi.

Le projet a été réalisé dans le cadre d'un travail pratique en groupe afin de mettre en application les notions de HTML, CSS et JavaScript.

## 2. Fonctionnalités principales

L'application propose les fonctionnalités suivantes :

- Sélection du thème du quiz.
- Tirage aléatoire de 10 questions par partie.
- Affichage de quatre propositions de réponse pour chaque question.
- Navigation entre les questions avec les boutons « Précédent » et « Suivant ».
- Suivi de la progression du questionnaire.
- Vérification des questions restées sans réponse avant la validation.
- Calcul automatique du score final.
- Affichage des résultats et des corrections.
- Possibilité de recommencer un quiz.
- Possibilité de revenir à la sélection des thèmes.
- Enregistrement de l'historique des tentatives.
- Conservation de l'historique dans le navigateur grâce à `localStorage`.

## 3. Technologies utilisées

| Technologie | Utilisation |
|---|---|
| HTML5 | Structure des pages et des éléments du quiz |
| CSS3 | Mise en forme et design de l'application |
| JavaScript | Gestion des questions, réponses, résultats et interactions |
| JSON | Stockage des questions |
| localStorage | Conservation de l'historique des tentatives |

## 4. Organisation du projet

Voici la structure principale du projet :

```text
Quiz_informatique/
│
├── index.html
│
├── css/
│   └── style.css
│
├── data/
│   └── questions.json
│
├── js/
│   ├── questions.js
│   ├── quiz.js
│   ├── resultat.js
│   └── storage.js
│
└── README.md
```

### Description des fichiers

**index.html**

Contient la structure HTML de l'application : sélection des thèmes, affichage des questions, écran des résultats et historique.

**css/style.css**

Contient les règles CSS permettant de définir l'apparence, la mise en page et le style de l'application.

**data/questions.json**

Contient la banque de questions organisée par thème, avec les propositions et les bonnes réponses.

**js/questions.js**

Gère le chargement des questions, leur validation, leur mélange aléatoire et la préparation des questionnaires.

**js/quiz.js**

Gère le déroulement du quiz : affichage des questions, sélection des réponses, navigation et suivi de la progression.

**js/resultat.js**

Gère la validation du quiz, le calcul du score, l'affichage des résultats, les corrections et les différentes actions après le quiz. Il assure également l'enregistrement et l'affichage de l'historique.

**js/storage.js**

Gère le stockage des tentatives dans le navigateur à l'aide de `localStorage`.

Ce fichier contient trois fonctions principales :

- `enregistrerTentative()` : enregistre une nouvelle tentative.
- `recupererHistorique()` : récupère les tentatives précédemment enregistrées.
- `supprimerHistorique()` : supprime l'historique enregistré.

## 5. Installation et lancement

### Prérequis

Pour utiliser le projet, il faut disposer de :
- Un navigateur web récent (Chrome, Firefox, Edge, etc.).
- Visual Studio Code ou un autre éditeur de code.
- L'extension Live Server dans Visual Studio Code (recommandée).

### Étapes de lancement

1. Télécharger ou cloner le dépôt GitHub.
2. Ouvrir le dossier du projet dans Visual Studio Code.
3. Installer l'extension **Live Server** si elle n'est pas déjà installée.
4. Ouvrir le fichier `index.html`.
5. Faire un clic droit et sélectionner **Open with Live Server**.
6. Le quiz s'ouvre automatiquement dans le navigateur.

**Remarque :** Il est recommandé d'utiliser un serveur local comme Live Server pour permettre le chargement correct des modules JavaScript et du fichier JSON.

## 6. Fonctionnement de l'historique

L'application utilise `localStorage` pour conserver les résultats des différentes tentatives.

Chaque tentative enregistrée contient les informations suivantes :

- Un identifiant.
- Le thème choisi.
- Le score obtenu.
- Le nombre total de questions.
- La date et l'heure de la tentative.

Les données sont enregistrées sous la clé `quiz_historique`.

Contrairement à une simple variable JavaScript, `localStorage` permet de conserver les données même après l'actualisation ou la fermeture du navigateur.

L'historique est toutefois propre au navigateur et à l'environnement de stockage utilisés.

## 7. Organisation du travail en groupe

Le projet a été réalisé en répartissant les tâches entre quatre membres :

| Membre | Responsabilité |
|---|---|
| Personne 1 | Création de l'interface HTML et CSS |
| Personne 2 | Gestion des questions et du tirage aléatoire |
| Personne 3 | Gestion de la logique et du déroulement du quiz |
| Personne 4 | Gestion des résultats et de la fonctionnalité de stockage de l'historique |

Cette répartition a permis de développer les différentes parties du projet indépendamment, puis de les intégrer.

## 8. Améliorations possibles

Plusieurs fonctionnalités pourraient être ajoutées dans de futures versions :

- Ajout de nouveaux thèmes informatiques.
- Augmentation du nombre de questions.
- Mise en place d'un chronomètre.
- Ajout d'un classement des meilleurs scores.
- Possibilité de supprimer l'historique depuis l'interface.
- Création d'un système de comptes utilisateurs.
- Sauvegarde des résultats dans une base de données.

## 9. Conclusion

Ce projet nous a permis de mettre en pratique les connaissances acquises en développement web, notamment la manipulation du DOM, les événements JavaScript, les modules, les tableaux, les objets, les fichiers JSON et le stockage local.

Il constitue une première application interactive permettant de combiner plusieurs notions fondamentales du développement web dans un projet réalisé en équipe.

---

**Projet :** Quiz Informatique  
**Type :** Application web interactive  
**Langages :** HTML, CSS et JavaScript  
**Stockage :** JSON et localStorage