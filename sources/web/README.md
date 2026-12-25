# Maths Première C et D, Excellencia Education

Site statique : aucun compte, aucun serveur, aucune donnée envoyée. La progression reste dans le navigateur de l'élève.

- `index.html`, `style.css`, `app.js` : les pages, l'apparence et le fonctionnement (accueil, chapitres, examens).
- `cours/` : un fichier par chapitre (cours, figures, exercices et corrections).
- `questions/` : 14 questions par chapitre. `q` question, `o` choix (le premier est le bon), ou `n` nombre attendu avec sa tolérance `t`, `e` explication.
- `sources/` : les textes des chapitres en clair et l'outil qui fabrique `cours/` et `questions/`. Pour modifier : changer `sources/src/NN.md`, puis `cd sources && npm install && node build.js ..`.

Règles des examens (en haut de `app.js`) : 10 questions par chapitre, bilans après les chapitres 6 et 10, examen final après le chapitre 15, 14/20 pour valider.

Mise en ligne : déposer tout le dossier à la racine d'un dépôt GitHub, puis activer GitHub Pages.
