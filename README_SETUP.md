# Configuration et Utilisation de Saad Al-Jah App

## 🚀 Démarrage Rapide

### Prérequis
- **Node.js** 18+ et **pnpm** 9+
- **Expo CLI** (installé automatiquement)
- **Clé API Gemini** (pour l'analyse des reçus)

### 1. Installation des Dépendances

```bash
cd saad-al-jah-app
pnpm install
```

### 2. Configuration de l'API Gemini

Obtenez votre clé API Gemini depuis [ai.google.dev](https://ai.google.dev) et configurez-la :

```bash
# Créer ou modifier le fichier .env
echo "GEMINI_API_KEY=votre_clé_api_ici" > .env
```

Ou modifiez directement le fichier `.env` :

```env
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
EXPO_PORT=8081
```

### 3. Lancer l'Application

#### Mode Web (Développement)
```bash
pnpm dev
```
L'application s'ouvrira sur `http://localhost:8081`

#### Mode Android
```bash
pnpm android
```

#### Mode iOS
```bash
pnpm ios
```

## 📱 Fonctionnalités Principales

### 1. **Analyse Automatique des Reçus (Gemini)**
- Prenez une photo ou sélectionnez une image de reçu
- L'API Gemini extrait automatiquement :
  - Montant de la transaction
  - Date et heure
  - Description des articles
  - Support du français et de l'arabe

### 2. **Filtres de Date**
- **Tous** : Affiche toutes les transactions
- **Aujourd'hui** : Transactions du jour
- **Semaine** : Transactions des 7 derniers jours
- **Mois** : Transactions des 30 derniers jours

### 3. **Recherche Intelligente (Gemini)**
- Recherchez par description (ex: "bouteille d'eau")
- Gemini analyse sémantiquement vos transactions
- Trouve les correspondances même avec des termes différents

### 4. **Gestion des Magasins**
- Créez et gérez vos magasins/commerces
- Associez les transactions à des magasins
- Supprimez les magasins inutilisés

### 5. **Statistiques**
- Montant total dépensé
- Nombre de transactions
- Filtrage par période

### 6. **Paramètres**
- Mode sombre/clair
- Gestion des magasins
- Déconnexion

## 🔧 Configuration Avancée

### Variables d'Environnement

| Variable | Description | Obligatoire |
|----------|-------------|------------|
| `GEMINI_API_KEY` | Clé API Google Gemini | ✅ Oui |
| `NODE_ENV` | Environnement (development/production) | ❌ Non |
| `EXPO_PORT` | Port de développement | ❌ Non (défaut: 8081) |
| `DATABASE_URL` | URL de la base de données | ✅ Oui (système) |
| `MANUS_OAUTH_CLIENT_ID` | ID client OAuth | ✅ Oui (système) |
| `MANUS_OAUTH_CLIENT_SECRET` | Secret client OAuth | ✅ Oui (système) |

### Scripts Disponibles

```bash
# Développement
pnpm dev              # Lancer dev server + metro bundler
pnpm dev:server       # Serveur backend uniquement
pnpm dev:metro        # Metro bundler uniquement

# Build
pnpm build            # Compiler le serveur backend
pnpm start            # Démarrer le serveur en production

# Qualité du Code
pnpm check            # Vérifier les types TypeScript
pnpm lint             # Linter le code
pnpm format           # Formater le code

# Base de Données
pnpm db:push          # Générer et migrer la base de données

# Tests
pnpm test             # Exécuter les tests

# Mobile
pnpm android          # Lancer sur Android
pnpm ios              # Lancer sur iOS

# QR Code
pnpm qr               # Générer un QR code pour Expo
```

## 📸 Structure des Assets

Tous les assets (icônes, écrans de démarrage) ont été générés automatiquement à partir de votre logo :

```
assets/images/
├── icon.png                      # Icône principale (1024x1024)
├── favicon.png                   # Favicon web (192x192)
├── splash-icon.png              # Écran de démarrage (512x512)
├── logo.png                      # Logo personnalisé
├── android-icon-foreground.png   # Icône Android (108x108)
├── android-icon-background.png   # Fond Android (108x108)
└── android-icon-monochrome.png   # Monochrome Android (108x108)
```

## 🔐 Sécurité

### Clé API Gemini
- **Ne jamais** commiter votre clé API dans Git
- Utilisez `.env` (local) ou variables d'environnement système
- Le fichier `.gitignore` exclut automatiquement `.env`

### Authentification OAuth
- Intégrée via Manus OAuth
- Gérée automatiquement par le système
- Tokens stockés de manière sécurisée

## 🐛 Dépannage

### Erreur: "GEMINI_API_KEY is not configured"
```bash
# Vérifiez que votre .env contient la clé
cat .env | grep GEMINI_API_KEY

# Ou configurez via variable d'environnement
export GEMINI_API_KEY=votre_clé_ici
```

### Erreur: "Cannot find module '@/lib/trpc'"
```bash
# Réinstallez les dépendances
pnpm install

# Nettoyez le cache
pnpm store prune
```

### Port 8081 déjà utilisé
```bash
# Utilisez un port différent
EXPO_PORT=8082 pnpm dev
```

### Problèmes de base de données
```bash
# Générez et migrez la base de données
pnpm db:push
```

## 📚 Documentation

- [Expo Router](https://expo.github.io/router)
- [React Native](https://reactnative.dev)
- [tRPC](https://trpc.io)
- [Drizzle ORM](https://orm.drizzle.team)
- [Google Gemini API](https://ai.google.dev)
- [TailwindCSS](https://tailwindcss.com)

## 🤝 Support

Pour toute question ou problème :
1. Consultez la documentation officielle
2. Vérifiez les fichiers `IMPLEMENTATION_STATUS.md` et `SETUP_GUIDE.md`
3. Vérifiez les logs de la console

## 📝 Notes de Version

### v1.0.0
- ✅ Analyse automatique des reçus avec Gemini
- ✅ Filtres de date avancés
- ✅ Recherche intelligente par description
- ✅ Gestion des magasins
- ✅ Statistiques complètes
- ✅ Interface en français
- ✅ Logo personnalisé
- ✅ Support du mode sombre/clair

---

**Créé avec ❤️ pour Saad Al-Jah App**
