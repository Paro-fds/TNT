# Phase préalable et démarrage — Migration TNT, Port-au-Prince

Version du 4 décembre 2026 · document de travail, rédigé avant S1 · copie de travail : [Claude Docs](https://claude.ai/artifact/2oce19cTTG9ES7HmHzVpC7)

## Objet et statut

Ce document conclut la phase préalable du projet de fin d’études : il répond à la question « pourquoi migrer la télévision analogique de Port-au-Prince vers la TNT ? » et esquisse le business plan de cette migration. Le porteur retenu est un **programme national conduit par l’État**, avec CONATEL comme régulateur.

C’est une **version préliminaire, rédigée avant S1**. Les chiffres qui dépendent de l’inventaire des stations (E1, S3–S6) et du chiffrage CAPEX/OPEX (E6, S15) ne sont pas encore connus : ils sont marqués « à établir » et seront complétés après S6 et S15. Les faits extérieurs sont sourcés ; les hypothèses sont signalées comme telles.

- **Partie A — Étude d’opportunité et de viabilité** : contexte, raisons de migrer, viabilité, risques, conclusion.
- **Partie B — Business plan du programme national** : analyse de marché, stratégie d’implémentation, équipe, plan de financement.

# Partie A — Étude d’opportunité et de viabilité

## Contexte et cadre réglementaire

La migration n’est plus une option en Haïti : un décret de 2026 impose l’extinction de l’analogique au **30 septembre 2027**, selon la presse qui en rend compte. La question pour la zone métropolitaine n’est donc plus « faut-il migrer ? » mais « comment migrer à temps et à quelles conditions ? ».

| Élément | Ce que disent les sources | À vérifier |
| --- | --- | --- |
| Norme | L’État a adopté la norme américaine ATSC pour la TNT, déjà mentionnée lors d’une réunion CONATEL du 10 août 2016 ([CONATEL](https://conatel.gouv.ht/node/231), [CONATEL](https://conatel.gouv.ht/node/103)). | Version ATSC 1.0 ou 3.0 non précisée (E2, S2/S6). |
| Décret | Décret publié au *Moniteur*, annoncé par un communiqué CONATEL du 7 avril 2026 ; daté du 26 mars 2026 par [Le Nouvelliste](https://lenouvelliste.com/article/267612/une-feuille-de-route-et-un-plan-operationnel-pour-la-migration-vers-la-television-numerique-terrestre-en-haiti) (qui signale aussi une feuille de route et un plan opérationnel du CONATEL), du 31 mars 2026 par Rezo Nòdwès ([Le Nouvelliste](https://lenouvelliste.com/article/266087/le-decret-portant-sur-la-migration-de-la-television-analogique-vers-la-television-numerique-terrestre-en-haiti-enfin-publie), [Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Deux dates circulent (26 ou 31 mars) : date et numéro du *Moniteur* à confirmer sur le texte officiel ; feuille de route du CONATEL à obtenir. |
| Extinction | Plus aucune émission analogique à compter du 30 septembre 2027 ; les concessions historiques VHF/UHF deviennent caduques à cette date ([Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Durée exacte du simulcast. |
| Modèle de diffusion | Canaux 2 à 50 attribués par appel d’offres à des opérateurs de multiplex ; 2 à 3 plateformes annoncées via CONATEL et la CNMP ([Rezo Nòdwès](https://rezonodwes.com/2026/05/comment-promouvoir-la-bonne-gouvernance-et-le-partenariat-public-prive-a-travers-la-transition-vers-la-tnt-et-lexploitation-des-frequences-700-mhz/)). | Calendrier des appels d’offres, non publié à ce jour selon la même source. |
| Spectre libéré | Bande 700 MHz (canaux 52 à 69) réservée aux réseaux mobiles 4G/5G : c’est le dividende numérique ([CONATEL](https://conatel.gouv.ht/node/103), [Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Mode d’attribution des licences 700 MHz. |
| Accompagnement | Des mesures pour les opérateurs et les ménages sont annoncées, mais non détaillées ; le décret ne dit pas qui les finance ([Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Contenu et financement des mesures. |

Le parc à migrer reste à mesurer : le plan de travail estime une trentaine de stations dans la zone métropolitaine, et une analyse de presse compte environ 134 stations autorisées dans les dix départements. L’inventaire (E1, S3–S6) fixera le chiffre de la zone d’étude.

Les articles de Rezo Nòdwès sont des analyses signées, et le site se présente comme partie prenante du paysage médiatique : leurs faits sont repris ici, pas leurs opinions.

## Pourquoi faire la migration ?

Il faut migrer pour trois raisons principales : la loi l’impose désormais, un canal numérique transporte plusieurs programmes là où l’analogique n’en porte qu’un, et le spectre libéré sert au haut débit mobile. Ne rien faire coûterait la perte du signal gratuit pour une part importante des foyers, comme le montre le cas mexicain.

| Raison | Ce qu’elle apporte à Port-au-Prince | Source |
| --- | --- | --- |
| Obligation réglementaire | Après le 30 septembre 2027, une station qui n’a pas migré ne peut plus émettre ; ses concessions analogiques deviennent caduques. | [Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/) |
| Efficacité du spectre | Un canal ATSC de 6 MHz transporte 19,39 Mbit/s : un programme HD avec plusieurs programmes SD, ou jusqu’à six programmes SD, au lieu d’un seul programme analogique. | [ATSC standards](https://en.wikipedia.org/wiki/ATSC_standards) |
| Dividende numérique | La bande 700 MHz libérée est réservée à la 4G/5G. À titre d’ordre de grandeur, les licences 700 MHz ont rapporté 19,12 milliards de dollars aux États-Unis (enchère n° 73) ; ce chiffre n’est pas transposable à Haïti. | [CONATEL](https://conatel.gouv.ht/node/103), [Digital dividend](https://en.wikipedia.org/wiki/Digital_dividend_after_digital_television_transition) |
| Objectifs de politique publique | Accès « juste et équitable » à la télévision sur tout le territoire, développement de l’industrie audiovisuelle et des contenus nationaux, réorganisation du paysage audiovisuel. | [CONATEL](https://conatel.gouv.ht/node/103) |
| Alignement régional | Les voisins qui ont choisi l’ATSC ont déjà basculé : États-Unis le 12 juin 2009, Mexique le 31 décembre 2015 ; la République dominicaine a programmé ses extinctions régionales entre septembre et décembre 2025. Haïti profite d’équipements et de retours d’expérience déjà éprouvés. | [ATSC standards](https://en.wikipedia.org/wiki/ATSC_standards), [Diario Libre](https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201) |
| Coût de l’inaction | Au Mexique, sans programme public, 37,45 % des foyers équipés d’un téléviseur auraient perdu le signal à l’extinction ; avec 10 112 261 téléviseurs distribués, la perte est estimée à 22,28 %. | [IFT, analyse du processus TDT](https://www.ift.org.mx/sites/default/files/conocenos/pleno/otrosdocumentos/adolfo-cuevas-teja/analisisdelprocesodetdtmexico0.pdf) |

La migration est donc à la fois une obligation et une occasion : la question qui reste à trancher est celle des conditions de sa réussite, traitée dans l’étude de viabilité.

## Étude de viabilité

La migration est techniquement viable et socialement justifiée à Port-au-Prince, où se concentrent les foyers équipés ; sa viabilité économique reste à démontrer et dépend de trois conditions : mutualiser la diffusion, cibler l’aide aux ménages et sécuriser l’énergie des sites.

| Dimension | Constat | Condition de viabilité | Statut |
| --- | --- | --- | --- |
| Technique | Norme ATSC éprouvée chez les voisins ; un canal de 6 MHz porte 19,39 Mbit/s, donc plusieurs programmes ([ATSC standards](https://en.wikipedia.org/wiki/ATSC_standards)). | Choisir la version (1.0 ou 3.0, non compatibles entre elles) et des sites d’émission validés (E2, E3, S10). | Favorable |
| Économique | Coûts des émetteurs, des liaisons STL et de l’adaptation des studios inconnus à ce stade. | Chiffrage CAPEX/OPEX (E6, S15) ; un multiplex partagé répartit le coût d’un émetteur entre plusieurs chaînes. | À établir |
| Institutionnelle | Décret publié et feuille de route CONATEL annoncée ; appels d’offres pour les multiplex pas encore publiés ; décret adopté sans Parlement, ce que certains contestent ([Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Calendrier officiel des appels d’offres et règles d’accès des chaînes aux multiplex. | Sous conditions |
| Sociale | En 2016-2017, 59,4 % des ménages urbains possédaient un téléviseur, contre 11,5 % en milieu rural (30,7 % au national) ([EMMUS-VI, tableau 2.5](https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf)). | Récepteurs ATSC ou décodeurs accessibles aux foyers modestes ; information du public avant l’extinction. | Sous conditions |
| Énergie et sécurité | 41 % des ménages avaient l’électricité (76 % en ville, 17 % en milieu rural) ([EMMUS-VI](https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf)) ; l’accès aux sites dépend de la situation sécuritaire. | Alimentation de secours des émetteurs (S14) et sites accessibles. | Sous conditions |

Les chiffres de l’EMMUS-VI datent de 2016-2017 et portent sur le milieu urbain, pas sur la seule zone métropolitaine : ils seront actualisés pendant l’inventaire. Au Mexique, l’IFT estime que 54,88 % des téléviseurs distribués par l’État sont allés à des foyers qui n’en avaient pas besoin pour garder le signal ([IFT](https://www.ift.org.mx/sites/default/files/conocenos/pleno/otrosdocumentos/adolfo-cuevas-teja/analisisdelprocesodetdtmexico0.pdf)) : cibler l’aide est une condition de viabilité, pas un détail.

## Risques et conclusion

Le risque principal est le calendrier : l’extinction est fixée au 30 septembre 2027, à moins de dix mois, alors que les appels d’offres pour les multiplex ne sont pas publiés.

| Risque | Signe observé | Réponse à étudier |
| --- | --- | --- |
| Report de l’extinction | La République dominicaine a repoussé plusieurs fois la sienne : fixée au 31 juillet 2024 par décret, puis programmée par région en 2025 ([Diario Libre](https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201)). | Extinction progressive par zone, avec simulcast, définie en E9 (S17). |
| Foyers privés de signal | Sans aide, 37,45 % des foyers mexicains équipés d’un téléviseur auraient perdu le signal ([IFT](https://www.ift.org.mx/sites/default/files/conocenos/pleno/otrosdocumentos/adolfo-cuevas-teja/analisisdelprocesodetdtmexico0.pdf)). | Décodeurs ciblés sur les foyers modestes déjà équipés d’un téléviseur. |
| Financement non défini | Le décret ne dit pas qui finance l’accompagnement ([Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Plan de financement (partie B) et chiffrage E6. |
| Exclusion des petites chaînes | Près d’une centaine de petites et moyennes entreprises sont concessionnaires historiques ([Rezo Nòdwès](https://rezonodwes.com/2026/04/migration-tv-numerique-pourquoi-haiti-na-pas-choisi-de-preserver-les-droits-acquis-des-concessionnaires-historiques-comme-la-republique-dominicaine/)). | Tarifs d’accès aux multiplex et mécanismes d’accompagnement (E8, S16). |
| Contestation du décret | Décret adopté en l’absence de Parlement. | Suivre la jurisprudence et la position des diffuseurs. |
| Données techniques difficiles à obtenir | Risque déjà identifié dans le plan de travail. | Lettres dès S1, relances, sources publiques, hypothèses documentées. |

**Conclusion.** La migration est **opportune** : elle est obligatoire, elle multiplie la capacité de chaque canal et elle libère la bande 700 MHz. Elle est **viable sous conditions** : mutualiser la diffusion par multiplex, cibler l’aide aux ménages, sécuriser l’énergie et l’accès des sites, et obtenir un calendrier officiel des appels d’offres. L’étude peut donc se poursuivre ; ces quatre conditions orientent les exigences E3 à E9.

# Partie B — Business plan du programme national

## Analyse de marché

Le programme crée un nouveau marché, celui de la diffusion par multiplex, entre des chaînes qui produisent des programmes et des foyers urbains qui les reçoivent ; il valorise en plus la bande 700 MHz auprès des opérateurs mobiles.

| Acteur | Rôle dans le marché | Ce que l’on sait | À collecter |
| --- | --- | --- | --- |
| Ménages téléspectateurs | Reçoivent gratuitement les programmes ; doivent s’équiper d’un récepteur ATSC ou d’un décodeur. | 59,4 % des ménages urbains possédaient un téléviseur en 2016-2017 ([EMMUS-VI](https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf)). | Nombre de foyers équipés dans la zone métropolitaine, part déjà compatible ATSC, prix local d’un décodeur. |
| Chaînes de télévision | Deviennent éditeurs de contenus et louent une capacité sur un multiplex. | Une trentaine dans la zone selon le plan de travail ; environ 134 stations autorisées au niveau national ([Rezo Nòdwès](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/)). | Inventaire E1 : nombre, puissance, équipements, revenus publicitaires. |
| Opérateurs de multiplex | Exploitent émetteurs et sites ; vendent de la capacité aux chaînes. | 2 à 3 plateformes annoncées, choisies par appel d’offres CONATEL/CNMP ([Rezo Nòdwès](https://rezonodwes.com/2026/05/comment-promouvoir-la-bonne-gouvernance-et-le-partenariat-public-prive-a-travers-la-transition-vers-la-tnt-et-lexploitation-des-frequences-700-mhz/)). | Cahier des charges, durée des concessions, tarifs d’accès. |
| Opérateurs mobiles | Acheteurs potentiels des licences 700 MHz pour la 4G/5G. | Bande 700 MHz réservée au mobile ([CONATEL](https://conatel.gouv.ht/node/103)). | Mode et calendrier d’attribution des licences. |
| Plateformes concurrentes | Câble, satellite, internet et applications : alternatives à la TNT gratuite. | 36,8 % des ménages urbains avaient une connexion internet et 89,9 % un téléphone portable en 2016-2017 ([EMMUS-VI](https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf)). | Nombre d’abonnés au câble et au satellite dans la zone. |
| Fournisseurs d’équipements | Émetteurs, antennes, encodeurs, décodeurs. | La norme ATSC est déjà en service aux États-Unis, au Mexique et en République dominicaine. | Prix indicatifs (S13), délais de livraison. |

La demande est concentrée en ville : un foyer rural sur neuf possédait un téléviseur, contre six sur dix en ville. Cela justifie de commencer par la zone métropolitaine.

## Stratégie d’implémentation

La stratégie proposée est une migration mutualisée et progressive : quelques multiplex partagés, Port-au-Prince en premier, une période de simulcast, puis l’extinction zone par zone avant le 30 septembre 2027.

- **Mutualiser** : les chaînes louent une capacité sur 2 à 3 multiplex au lieu d’exploiter chacune son émetteur, ce qui réduit le nombre d’émetteurs et de sites à financer.
- **Commencer par la zone métropolitaine** : elle concentre les foyers équipés et les chaînes.
- **Faire cohabiter analogique et numérique** le temps que les foyers s’équipent, comme le prévoit le CONATEL ([CONATEL](https://conatel.gouv.ht/node/103)).
- **Cibler l’aide** : des décodeurs pour les foyers modestes déjà équipés d’un téléviseur. La République dominicaine a remis plus de 900 000 boîtiers convertisseurs à des foyers vulnérables avec la BID ([Diario Libre](https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201)).
- **Informer** les foyers bien avant l’extinction de chaque zone.

```mermaid
flowchart LR
    P1["<b>Phase 1 — Cadre et sélection</b><br/>Décret de mars 2026<br/>Appels d’offres<br/>2 à 3 multiplex"]
    P2["<b>Phase 2 — Déploiement</b><br/>Sites et émetteurs<br/>Port-au-Prince d’abord<br/>Liaisons STL"]
    P3["<b>Phase 3 — Simulcast</b><br/>Analogique + ATSC<br/>Décodeurs ciblés<br/>Information du public"]
    P4["<b>Phase 4 — Extinction</b><br/>Par zone de couverture<br/>Concessions caduques<br/>700 MHz libérée<br/><b>30 sept. 2027</b>"]
    P1 -- "porte : opérateurs choisis" --> P2
    P2 -- "porte : couverture vérifiée" --> P3
    P3 -- "porte : seuil de foyers équipés" --> P4
```

*L’extinction du 30 septembre 2027 fixe le rythme de quatre phases. Dates intermédiaires à fixer ; les flèches sont les portes de passage d’une phase à l’autre.*

Chaque phase ne s’ouvre qu’une fois la porte précédente franchie ; seule l’échéance finale est fixée, les autres dates dépendent des appels d’offres. Le découpage détaillé par zone sera établi en E9 (S17).

## Équipe

Le programme est porté par l’État et piloté par le CONATEL ; l’étude qui le prépare est conduite par quatre étudiants et leur encadreur.

**Gouvernance du programme**

| Acteur | Responsabilité dans le programme | Statut |
| --- | --- | --- |
| État haïtien | Fixe le cadre par décret, décide du financement public et de l’aide aux ménages. | Décret publié ; financement non précisé. |
| CONATEL | Régulateur : plan de fréquences, feuille de route, sélection des opérateurs de multiplex, licences 700 MHz. | Feuille de route annoncée. |
| CNMP | Conduit les appels d’offres publics pour les plateformes de multiplex ([Rezo Nòdwès](https://rezonodwes.com/2026/05/comment-promouvoir-la-bonne-gouvernance-et-le-partenariat-public-prive-a-travers-la-transition-vers-la-tnt-et-lexploitation-des-frequences-700-mhz/)). | Appels d’offres non publiés. |
| Opérateurs de multiplex | Déploient et exploitent émetteurs, sites et liaisons ; vendent la capacité aux chaînes. | À sélectionner. |
| Chaînes de télévision | Produisent les programmes et adaptent leurs studios au numérique. | Inventaire E1. |
| TNH | Référence technique : retour d’expérience sur la diffusion numérique (visite prévue en S7). | À rencontrer. |
| Bailleurs de fonds | Financement possible de l’aide aux ménages, comme la BID en République dominicaine. | Hypothèse. |

**Équipe d’étude du PFE**

| Réf. | Membre | Domaine dans l’étude |
| --- | --- | --- |
| R1 | Skin-Paolatchi Dorfilus | Coordination et ingénierie radio : propagation, simulations, sites et énergie |
| R2 | Joas Guerrier | Terrain, données et institutions : enquêtes, CONATEL, TNH |
| R3 | Valcin Vaillant | Architecture réseau et ATSC : multiplex, SFN/MFN, liaisons STL |
| R4 | Widmaken Louis | Économie, réglementation et transition : CAPEX/OPEX, simulcast, feuille de route |
| Encadreur | Joses Jean Baptiste | Supervision et validation aux rencontres S5, S9, S13 et S18 |

## Plan de financement

Aucun montant n’est encore chiffré : le plan fixe pour l’instant qui paie quoi, et d’où peut venir l’argent. Les montants seront établis par le chiffrage CAPEX/OPEX (E6, S15) à partir des prix relevés en S13.

**Postes de coûts**

| Poste | Payeur pressenti | Montant |
| --- | --- | --- |
| Émetteurs ATSC, antennes, encodage et multiplexage | Opérateurs de multiplex (concession) | À établir (S13, S15) |
| Sites, pylônes, abris et énergie de secours | Opérateurs de multiplex | À établir (S14, S15) |
| Liaisons studio-émetteur (STL) | Chaînes ou opérateurs, selon le modèle retenu | À établir (S13) |
| Adaptation des studios au numérique | Chaînes de télévision | À établir (S13) |
| Décodeurs pour les foyers ciblés | État, avec bailleurs éventuels | Formule ci-dessous |
| Information du public et suivi de la transition | État et CONATEL | À établir (S15) |

Le coût de l’aide aux ménages se calcule ainsi, une fois connus le nombre de foyers ciblés et le prix local d’un décodeur :

```math
C_{aide} = N_{foyers\ ciblés} \times (P_{décodeur} + C_{distribution})
```

**Sources de financement possibles**

| Source | Ce qu’elle finance | Statut |
| --- | --- | --- |
| Licences de la bande 700 MHz | Aide aux ménages et information du public | Hypothèse à tester : le mode d’attribution n’est pas connu. |
| Capital des opérateurs de multiplex | Infrastructure de diffusion, remboursée par les tarifs payés par les chaînes | Dépend du cahier des charges des appels d’offres. |
| Bailleurs multilatéraux | Décodeurs pour les foyers vulnérables ; la BID a soutenu ce poste en République dominicaine ([Diario Libre](https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201)) | Hypothèse. |
| Budget de l’État | Part non couverte par les autres sources | Non précisé par le décret. |
| Fonds de transition pour les petites chaînes | Adaptation des studios des petites stations | Proposition d’une tribune ([Rezo Nòdwès](https://rezonodwes.com/2026/05/comment-promouvoir-la-bonne-gouvernance-et-le-partenariat-public-prive-a-travers-la-transition-vers-la-tnt-et-lexploitation-des-frequences-700-mhz/)), pas une mesure annoncée. |

Le principe à vérifier est que les recettes de la bande 700 MHz couvrent l’aide aux ménages, tandis que l’infrastructure se finance par les tarifs des multiplex. Le Mexique montre la limite à éviter : une aide mal ciblée, dont l’IFT estime que 54,88 % des téléviseurs distribués n’étaient pas nécessaires.

## Données à collecter

Huit données manquent pour passer de cette version préliminaire à une version chiffrée ; le membre proposé suit le domaine que lui attribue le plan de travail.

- [ ] Texte officiel du décret : date exacte (26 ou 31 mars 2026) et numéro du *Moniteur* — R4
- [ ] Feuille de route et plan opérationnel du CONATEL, calendrier des appels d’offres — R2
- [ ] Version de la norme retenue (ATSC 1.0 ou 3.0) — R3
- [ ] Nombre et caractéristiques des stations de la zone métropolitaine (inventaire E1) — R2 et R3
- [ ] Nombre de foyers équipés d’un téléviseur dans la zone, chiffre plus récent que l’EMMUS-VI 2016-2017 — R2
- [ ] Prix local d’un décodeur ATSC et coût de distribution — R4
- [ ] Sites d’émission candidats et solutions d’énergie de secours — R1
- [ ] Mode d’attribution et valeur attendue des licences 700 MHz — R4

## Sources

Pages consultées au 4 décembre 2026.

- [CONATEL — La transition de la télévision analogique vers la télévision numérique en Haïti](https://conatel.gouv.ht/node/103)
- [CONATEL — Plan stratégique pour la transition (réunion du 10 août 2016)](https://conatel.gouv.ht/node/231)
- [Le Nouvelliste — Publication du décret sur la migration vers la TNT](https://lenouvelliste.com/article/266087/le-decret-portant-sur-la-migration-de-la-television-analogique-vers-la-television-numerique-terrestre-en-haiti-enfin-publie) (lecture partielle, accès restreint)
- [Le Nouvelliste — Feuille de route et plan opérationnel pour la migration](https://lenouvelliste.com/article/267612/une-feuille-de-route-et-un-plan-operationnel-pour-la-migration-vers-la-television-numerique-terrestre-en-haiti) (lecture partielle, accès restreint)
- [Rezo Nòdwès — Le 30 septembre 2027, l’analogique s’éteint](https://rezonodwes.com/2026/11/le-30-septembre-2027-lanalogique-seteint-que-deviendront-les-televisions-haitiennes/) (analyse signée)
- [Rezo Nòdwès — Droits acquis des concessionnaires historiques](https://rezonodwes.com/2026/04/migration-tv-numerique-pourquoi-haiti-na-pas-choisi-de-preserver-les-droits-acquis-des-concessionnaires-historiques-comme-la-republique-dominicaine/) (tribune)
- [Rezo Nòdwès — Gouvernance, PPP et fréquences 700 MHz](https://rezonodwes.com/2026/05/comment-promouvoir-la-bonne-gouvernance-et-le-partenariat-public-prive-a-travers-la-transition-vers-la-tnt-et-lexploitation-des-frequences-700-mhz/) (tribune)
- [EMMUS-VI Haïti 2016-2017, rapport final](https://dhsprogram.com/pubs/pdf/FR326/FR326.pdf) (tableaux 2.4 et 2.5)
- [IFT — Analyse du processus de transition à la TDT au Mexique](https://www.ift.org.mx/sites/default/files/conocenos/pleno/otrosdocumentos/adolfo-cuevas-teja/analisisdelprocesodetdtmexico0.pdf)
- [Diario Libre — Calendrier de l’extinction analogique en République dominicaine](https://diariolibre.com/planeta/tecnologia/2025/06/24/indotel-dice-apagon-analogico-en-el-pais-se-hara-en-diciembre/3161201)
- [Wikipedia — ATSC standards](https://en.wikipedia.org/wiki/ATSC_standards)
- [Wikipedia — Digital dividend after digital television transition](https://en.wikipedia.org/wiki/Digital_dividend_after_digital_television_transition)
