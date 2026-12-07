# TODO

- [x] Fournisseur algérien / interface française — les libellés de l’application, l’offre et le document sont en français, avec le fournisseur configurable pour l’activité de vente de machines.
- [x] En-tête de facture — nom et activité du fournisseur, titre « FACTURE PROFORMA », numéro au format `PF-AAAA-XXXX` et zone de téléversement de logo PNG/JPG/SVG avec marqueur de remplacement.
- [x] Fournisseur et client — colonnes séparées avec les champs fournisseur Adresse, Tél, Email, Web, RC, NIF, NIS, AI et client Nom, Adresse, RC, NIF; les données fournisseur sont reprises des paramètres de l’entreprise.
- [x] Informations d’offre — date, validité, devise et conditions de paiement modifiables.
- [x] Tableau — colonnes N°, Référence, Désignation et sous-titre, Qté, Prix unitaire et Montant; ajout et suppression de produits.
- [x] Calculs — Total HT, remise en pourcentage ou montant fixe, taux TVA modifiable (19 % par défaut), Total TTC et montant en lettres françaises automatiquement recalculé.
- [x] Notes et bas de page — remarques éditables, RIB, zone de cachet/signature et coordonnées de contact provenant des paramètres entreprise.
- [x] Pagination et export codés — première feuille avec en-tête/parties/infos/tableau; feuilles suivantes avec continuation du tableau seulement; totaux et mots sur la dernière feuille; pied de page flex poussé en bas de cette dernière feuille. PDF rendu feuille A4 par feuille avec jsPDF/html2canvas; Android dirige l’action d’impression vers le téléchargement PDF.
- [x] Présentation — style blanc, typographie Inter, accents noirs/orange, lignes alternées et montants mis en avant.
- [x] Vérification statique — `pnpm check` et `pnpm build` réussissent; le build affiche seulement un avertissement non bloquant sur le script config non-module et la taille du chunk.
- [x] Édition inline sur la feuille — aperçu A4 modifiable pour numéro, date/validité/devise/paiement, coordonnées fournisseur/client, champs légaux, produits et sous-titres, notes/RIB, mode/montant de remise et taux TVA; les changements mettent à jour l’éditeur et les totaux.
- [ ] Contrôle visuel impression/PDF — vérifier des factures courtes, longues et avec contenu de texte long sur le rendu A4 réel avant d’affirmer l’absence de coupure ou le positionnement correct du pied de page dans tous les cas.
