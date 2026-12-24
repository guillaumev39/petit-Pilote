# Le Petit Pilote

Un jeu de géographie en 3D pour les enfants d'environ 5 ans, même s'ils ne lisent pas encore. Tout est dit à voix haute, en français ou en anglais.

- 60 pays à retrouver sur le globe, avec un personnage ou un symbole, un drapeau et des anecdotes
- L'enfant cherche d'abord sans aide ; les indices arrivent en cas d'hésitation, ou avec l'ampoule
- Le rythme s'adapte, et les pays ratés reviennent plus vite
- Aucune installation, aucun compte, aucune publicité ; la progression reste dans le navigateur

Pour jouer sans internet, télécharger le dossier et ouvrir `index.html`.

## Technique

Site statique, sans build. `textes.js` et `pays2.js` contiennent les phrases (changer un texte ne change pas la voix enregistrée), `monde.js` le globe, `jeu.js` le déroulé, `modeles.js` et `symboles.js` les modèles 3D.

## Crédits

- Frontières : Natural Earth (domaine public), simplifiées
- 3D : three.js (MIT)
- Drapeaux : flag-icons (MIT)
- Police : Baloo 2 (SIL OFL 1.1)
- Voix de synthèse Piper : SIWIS (CC-BY 4.0) en français, Cori (domaine public) en anglais
