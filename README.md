# LearnSmart

Application d'apprentissage avec flashcards utilisant l'algorithme de répétition espacée pour optimiser la mémorisation.

## Fonctionnalités

- ✨ **Flashcards intelligentes** avec algorithme de répétition espacée
- ⏰ **Timer Pomodoro** intégré pour les sessions d'étude
- 📊 **Tableau de bord** avec statistiques de progression
- 🔐 **Authentification** via Supabase
- 📱 **Notifications push** pour les révisions
- 📁 **Import/Export** des flashcards au format CSV
- 🎨 **Interface moderne** et responsive

## Installation locale

1. **Cloner le projet**
```bash
git clone <repository-url>
cd learnsmart
```

2. **Installer les dépendances**
```bash
npm install
```

3. **Configuration Supabase**
```bash
cp .env.example .env
```
Remplissez les variables d'environnement avec vos clés Supabase.

4. **Lancer le serveur de développement**
```bash
npm run dev
```

5. **Build pour la production**
```bash
npm run build
```

## Configuration Supabase

### Variables d'environnement requises
- `VITE_SUPABASE_URL`: URL de votre projet Supabase
- `VITE_SUPABASE_ANON_KEY`: Clé publique anonyme
- `VITE_SUPABASE_SERVICE_ROLE_KEY`: Clé de service (pour les fonctions backend)

### Base de données
L'application utilise la table `kv_store_a068ca19` fournie par défaut pour stocker toutes les données.

### Authentification
Configurez l'authentification Supabase avec les providers souhaités.

## Structure du projet

```
├── components/          # Composants React
│   ├── auth/           # Authentification
│   ├── dashboard/      # Tableau de bord
│   ├── flashcards/     # Gestion des flashcards
│   ├── pomodoro/       # Timer Pomodoro
│   └── ui/             # Composants UI (Shadcn)
├── supabase/           # Fonctions backend
├── utils/              # Utilitaires
└── styles/             # Styles globaux
```

## Technologies utilisées

- **Frontend**: React 18, TypeScript, Tailwind CSS v4
- **UI**: Shadcn/ui, Radix UI, Lucide Icons
- **Backend**: Supabase (Auth, Database, Functions)
- **Build**: Vite
- **Graphiques**: Recharts
- **Notifications**: Sonner, Web Push API

## Compte administrateur

Un compte administrateur est automatiquement créé :
- **Email**: admin@learnsmart.com
- **Mot de passe**: admin123

## Développement

Le projet utilise :
- ESLint pour le linting
- TypeScript pour la vérification de types
- Prettier pour le formatage (optionnel)

```bash
# Vérification des types
npm run type-check

# Linting
npm run lint
```

## Licence

Ce projet est privé et propriétaire.