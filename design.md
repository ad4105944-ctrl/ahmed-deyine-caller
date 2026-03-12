# Design Plan - Saad Al-Jah App

## Aperçu de l'Application

**Nom:** Saad Al-Jah (سعد الجاه)  
**Slogan:** "حقك محفوظ وحسابك مضبوط" (Ton droit est protégé, ton compte est équilibré)  
**Plateforme:** Android (compatible Huawei Pura 60)  
**Orientation:** Portrait (9:16)  
**Utilisation:** Une main

---

## Liste des Écrans

1. **Écran d'accueil (Home)** - Affiche la liste des transactions
2. **Écran d'ajout de transaction** - Capture/sélection d'image et analyse OCR
3. **Écran de détail de transaction** - Affiche les détails complets
4. **Écran de filtres et statistiques** - Menu latéral (3 points)
5. **Écran de paramètres** - Configuration de l'application

---

## Contenu Principal et Fonctionnalités

### 1. Écran d'Accueil (Home)

**Contenu:**
- En-tête avec titre "Saad Al-Jah" et bouton "+" pour ajouter une transaction
- Liste de cartes (Cards) affichant les transactions, triées de la plus récente à la plus ancienne
- Chaque carte contient:
  - Montant (en gras, couleur primaire)
  - Date et heure
  - Nom du magasin/commerce
  - Description des articles achetés (aperçu)
  - Icône pour voir plus ou supprimer

**Fonctionnalités:**
- Affichage en temps réel des transactions
- Tri automatique par date (plus récent en premier)
- Swipe pour supprimer une transaction
- Tap sur une carte pour voir les détails complets
- Menu latéral (3 points) pour filtrer et statistiques

---

### 2. Écran d'Ajout de Transaction

**Contenu:**
- Bouton "Sélectionner une image" (camera/galerie)
- Zone d'affichage de l'image sélectionnée
- Champs pré-remplis (après analyse OCR):
  - **Montant** (REAL) - Éditable
  - **Date** (DATE) - Éditable avec sélecteur
  - **Heure** (TIME) - Éditable
- Champ texte libre: "Qu'as-tu acheté?" (description des articles)
- Sélecteur de magasin/commerce (dropdown)
- Bouton "Enregistrer la transaction"
- Bouton "Annuler"

**Fonctionnalités:**
- Intégration Gemini AI pour l'analyse OCR
- Extraction automatique du montant, date et heure
- Validation des données avant enregistrement
- Stockage local (SQLite) avec lien vers l'image

---

### 3. Écran de Détail de Transaction

**Contenu:**
- Image du reçu en grand
- Détails complets:
  - Montant
  - Date et heure
  - Magasin
  - Description des articles
- Boutons d'action:
  - Modifier
  - Supprimer
  - Partager (optionnel)

---

### 4. Écran de Filtres et Statistiques (Menu Latéral - 3 Points)

**Contenu:**
- **Recherche:** Champ texte pour chercher par mot-clé (ex: "sucre", "huile")
- **Filtrer par période:**
  - Aujourd'hui
  - Cette semaine
  - Ce mois
  - Cette année
  - Personnalisé (sélecteur de dates)
- **Statistiques:**
  - Montant total pour la période sélectionnée
  - Nombre de transactions
  - Montant moyen par transaction
  - Graphique simple (barre ou camembert) montrant la répartition par magasin

---

### 5. Écran de Paramètres

**Contenu:**
- Gestion des magasins (ajouter, modifier, supprimer)
- Paramètres de l'application:
  - Thème (clair/sombre)
  - Langue (arabe/français)
  - Notifications
- Informations sur l'application (version, mentions légales)

---

## Flux Utilisateur Clé

### Flux 1: Ajouter une nouvelle transaction

1. Utilisateur appuie sur le bouton "+" (Home)
2. Navigue vers l'écran "Ajouter une transaction"
3. Sélectionne une image du reçu (caméra ou galerie)
4. L'application analyse l'image avec Gemini AI
5. Les champs (montant, date) se remplissent automatiquement
6. Utilisateur complète le champ "Qu'as-tu acheté?"
7. Sélectionne le magasin
8. Appuie sur "Enregistrer"
9. Retour à l'écran d'accueil avec la nouvelle transaction affichée

### Flux 2: Filtrer par période

1. Utilisateur appuie sur le menu (3 points) depuis l'écran d'accueil
2. Sélectionne "Ce mois" (par exemple)
3. La liste se met à jour pour afficher uniquement les transactions du mois
4. Les statistiques s'affichent (total, nombre, moyenne)

### Flux 3: Rechercher une transaction

1. Utilisateur appuie sur le menu (3 points)
2. Tape un mot-clé dans le champ "Recherche" (ex: "sucre")
3. La liste se filtre en temps réel
4. Affiche uniquement les transactions contenant ce mot-clé

---

## Choix de Couleurs

**Palette Primaire:**
- **Couleur primaire:** #1E88E5 (Bleu moderne)
- **Couleur secondaire:** #43A047 (Vert pour les montants positifs)
- **Couleur d'accent:** #FB8C00 (Orange pour les avertissements)
- **Arrière-plan:** #FFFFFF (Blanc en mode clair) / #121212 (Gris foncé en mode sombre)
- **Surface:** #F5F5F5 (Gris clair) / #1E1E1E (Gris sombre)
- **Texte primaire:** #212121 (Noir) / #FFFFFF (Blanc)
- **Texte secondaire:** #757575 (Gris) / #BDBDBD (Gris clair)

**Branding:**
- Logo: Image utilisateur (avatar/icône personnalisée)
- Typographie: Roboto (système par défaut)
- Espacement: Multiples de 8px (8, 16, 24, 32, 48)

---

## Notes de Conception

- **Accessibilité:** Contraste suffisant, tailles de texte lisibles (min 14px)
- **Performance:** Utiliser FlatList pour les listes longues, images optimisées
- **Sécurité:** Données stockées localement (SQLite), pas de transmission cloud par défaut
- **Localisation:** Support arabe (RTL) et français (LTR)
