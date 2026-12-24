# it's DOC

Site mobile-first pour la boutique it's DOC, située à Dékon, Lomé (Togo).

## Infrastructure créée
- Projet Supabase dédié : `its-doc` (région `eu-west-1`).
- Catalogue : catégories et produits.
- Demandes clients : formulaire public sécurisé par Row Level Security.
- Préparation des tables commandes, lignes de commande, rendez-vous réparation et profils d'administration.
- Les tables privées (commandes, rendez-vous et profils) ne sont pas exposées au public.
- Le formulaire du site transmet désormais les demandes à Supabase.

## Première version du site
- Présentation de la boutique.
- Rubriques téléphones, accessoires, réparation et importation depuis la Chine.
- Navigation responsive pour téléphone.

## À réaliser avant ouverture commerciale
- Ajouter le vrai catalogue : photos, prix en FCFA, stocks et variantes.
- Configurer un compte propriétaire et des accès d'administration sécurisés.
- Ajouter les écrans de gestion des produits, commandes et rendez-vous.
- Construire le parcours de commande et le suivi de livraison.
- Choisir et valider un prestataire Mobile Money et un compte marchand.
- Configurer le stockage des images.
- Confirmer les coordonnées, horaires et conditions avec le propriétaire.

Aucun paiement n'est activé. Le numéro Mobile Money communiqué n'est pas présenté comme moyen de paiement actif. Les tables de commandes sont préparées mais ne sont pas encore connectées au parcours public.

## Publication
Dans le dépôt : Settings → Pages → Build and deployment → Deploy from a branch → main → /(root).
