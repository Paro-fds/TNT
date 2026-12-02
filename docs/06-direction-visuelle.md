# Direction visuelle proposée

## Intention

Créer une interface sobre, lisible et actuelle pour le suivi du projet de migration vers la TNT. L’identité visuelle doit évoquer à la fois la télécommunication radio et le passage de l’analogique vers une architecture numérique.

## Symbole

Proposition de signe graphique simple, utilisable dans l’en-tête et comme favicon : des ondes radio concentriques qui se prolongent vers quelques nœuds reliés entre eux. Les ondes représentent la diffusion terrestre ; les nœuds représentent les stations, le réseau et les plateformes numériques. Le symbole doit rester compréhensible en petit format, sans dessin détaillé d’un téléviseur ni illustration décorative.

Ce symbole peut être construit en SVG à partir de formes simples afin de rester net à toute taille et de pouvoir être modifié sans dépendre d’une image générée.

## Interface

- Fond général clair et légèrement cassé, surfaces blanches, texte bleu nuit pour la lisibilité.
- Une seule couleur d’accent turquoise ou cyan pour les liens, actions principales et éléments de signal.
- Couleurs d’état accessibles et cohérentes : gris pour « à faire », bleu pour « en cours », ambre pour « en révision », vert pour « terminée » et rouge doux pour les retards ou blocages.
- Typographie sans empattement, hiérarchie simple, espaces généreux et tableaux compacts.
- Interface responsive et entièrement en français.
- Navigation centrée sur Projet, Planification, Tâches, Exigences, Livrables et Revues.
- Le tableau de bord met en avant les tâches par statut, les prochaines échéances, les retards, les livrables à examiner et les jalons à venir. Il ne présente pas de pourcentage global réel avant validation de sa méthode de calcul ; seule la démonstration locale du signal de progression affiche un pourcentage simulé, signalé comme tel et non enregistré.

## Motif de données

Les graphiques doivent servir la lecture du projet : une frise S1–S24, les étapes liées aux exigences E1–E9 et une représentation simple des stations ou des liaisons lorsqu’une donnée géographique est disponible. Les cartes de couverture radio ne seront affichées que lorsqu’elles seront fournies ; le MVP ne simulera pas de données radio.

L’image d’avancement représente les neuf exigences comme des nœuds rattachés au projet. Une exigence en cours reçoit une impulsion animée ; une exigence satisfaite garde un tracé lumineux. L’animation se déclenche à la suite d’un changement d’état, sans animation en boucle. Les états définitifs doivent provenir des données métier, selon une règle à valider ; aucun pourcentage réel n’est calculé tant que sa formule et la règle de satisfaction ne sont pas approuvées (la démonstration locale n’affiche qu’un pourcentage simulé).

## Illustrations des espaces

Prévoir une illustration symbolique propre à chaque espace principal, dessinée dans le même style vectoriel léger. Chaque image reprend un détail du symbole commun (onde, liaison ou nœud) afin que l’ensemble paraisse appartenir au même produit.

| Espace | Idée d’illustration |
| --- | --- |
| Projet | Antenne diffusant vers les nœuds d’une carte schématique de Port-au-Prince |
| Planification | Frise des semaines traversée par une onde qui devient un tracé numérique |
| Tâches | Nœuds reliés avec des états visuels distincts, du travail à faire à la validation |
| Exigences | Neuf points reliés aux étapes et aux résultats du projet |
| Livrables | Résultat technique représenté par un document relié à une station ou à un réseau |
| Revues | Échange entre le groupe et l’encadreur, illustré par des bulles et un signal de validation ou de correction |

Ces illustrations servent d’en-tête de section ou d’état vide, et non de décoration sur chaque carte. Elles ne doivent pas représenter des simulations radio ou des cartes de couverture réelles avant que les données correspondantes soient disponibles. Un style SVG ou CSS, plutôt que des photographies, facilitera la cohérence, l’adaptation aux écrans et le chargement rapide.

## Principes retenus pour l’interface

- Le principe du symbole « ondes radio vers réseau de nœuds ».
- La palette claire bleu nuit / turquoise.
- La priorité donnée à un tableau de bord de suivi et à la frise des semaines.
- La série d’illustrations vectorielles par espace, avec le même vocabulaire graphique.

Cette direction a été approuvée pour la première interface. Elle ne modifie pas les décisions métier ni ne suppose de données de couverture radio qui ne figurent pas dans les sources.
