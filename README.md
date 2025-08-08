# LearnSmart - Plateforme de Révision Intelligente

LearnSmart est une plateforme web moderne d'apprentissage qui utilise des techniques scientifiquement prouvées comme la répétition espacée, les flashcards et la méthode Pomodoro pour optimiser l'apprentissage et la mémorisation.

## 🚀 Fonctionnalités

### ✨ Fonctionnalités principales
- **Flashcards intelligentes** avec algorithme de répétition espacée (SM-2)
- **Export/Import CSV** pour la portabilité des données
- **Notifications push** pour les rappels de révision (fonctionnalité simplifiée)
- **Timer Pomodoro** pour la gestion du temps d'étude
- **Système d'authentification** avec rôles utilisateur (étudiant/admin)
- **Tableau de bord** avec statistiques et suivi des progrès
- **Interface responsive** adaptée mobile et desktop
- **Panneau d'administration** pour la gestion des utilisateurs
- **Interface responsive** optimisée pour tous les appareils

### 🏗️ Architecture technique
- **Frontend** : React avec TypeScript, Tailwind CSS v4
- **Backend** : Supabase Edge Functions avec Hono
- **Base de données** : PostgreSQL (via Supabase)
- **Authentification** : Supabase Auth
- **Architecture** : MVC avec APIs RESTful
- **Tests** : Prêt pour les tests unitaires
- **Déploiement** : Figma Make (avec possibilité d'export)

## 📋 Prérequis

- Navigateur web moderne (Chrome, Firefox, Safari, Edge)
- Connexion internet stable
- Compte Supabase configuré (pour l'administrateur)

## 🛠️ Installation

### Option 1 : Utilisation directe (Recommandée)
L'application est déjà déployée et fonctionnelle dans Figma Make. Aucune installation supplémentaire n'est requise.

### Option 2 : Installation locale (Développement)
```bash
# Cloner le repository
git clone [URL_DU_REPOSITORY]
cd learnsmart

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env.local
# Éditer .env.local avec vos clés Supabase

# Lancer le serveur de développement
npm run dev
```

## 📚 Guide d'utilisation

### Pour les Étudiants

#### 1. Inscription et connexion
1. Visitez la page d'accueil
2. Cliquez sur "Inscription" 
3. Remplissez le formulaire avec vos informations
4. Confirmez votre compte et connectez-vous

#### 2. Créer des flashcards
1. Accédez à l'onglet "Flashcards" 
2. Cliquez sur "Nouvelle Flashcard"
3. Saisissez votre question et réponse
4. Ajoutez une catégorie et des tags (optionnel)
5. Sauvegardez

#### 3. Réviser avec la répétition espacée
1. Allez dans "Session d'étude"
2. Révisez les cartes présentées
3. Évaluez la difficulté (Difficile/Moyen/Facile/Parfait)
4. L'algorithme optimise automatiquement les prochaines révisions

#### 4. Utiliser le timer Pomodoro
1. Accédez à l'onglet "Pomodoro"
2. Configurez le type de session (25min travail / 5min pause)
3. Ajoutez un sujet d'étude (optionnel)
4. Lancez le timer et concentrez-vous
5. Prenez les pauses recommandées

### Pour les Administrateurs

#### 1. Accès au panneau admin
1. Connectez-vous avec un compte administrateur
2. Accédez à l'onglet "Administration"

#### 2. Gestion des utilisateurs
- Visualisez la liste complète des utilisateurs
- Consultez leurs statistiques d'utilisation
- Recherchez des utilisateurs spécifiques

#### 3. Analyse des données
- Consultez les statistiques globales de la plateforme
- Identifiez les utilisateurs les plus actifs
- Surveillez l'engagement général

## 🔧 Configuration technique

### Variables d'environnement requises
```
SUPABASE_URL=votre_url_supabase
SUPABASE_ANON_KEY=votre_cle_anonyme
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role
```

### Structure de la base de données
L'application utilise une table KV store flexible qui stocke :
- Profils utilisateurs
- Flashcards
- Sessions Pomodoro
- Statistiques d'apprentissage

## 🧪 Tests

### Tests manuels recommandés
1. **Authentification** : inscription, connexion, déconnexion
2. **Flashcards** : création, modification, suppression, révision
3. **Pomodoro** : démarrage, pause, arrêt des sessions
4. **Responsive** : test sur mobile et desktop
5. **Permissions** : accès admin vs étudiant

### Tests automatisés (à implémenter)
```bash
# Tests unitaires
npm run test

# Tests d'intégration
npm run test:integration

# Tests e2e
npm run test:e2e
```

## 🚀 Déploiement

### Déploiement Vercel (Recommandé)
```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Configurer les variables d'environnement dans le dashboard Vercel
```

### Déploiement Netlify
```bash
# Build de production
npm run build

# Upload du dossier dist/ sur Netlify
```

## 🔒 Sécurité

### Mesures implémentées
- Authentification sécurisée via Supabase Auth
- Validation des données côté serveur
- Séparation des rôles (étudiant/admin)
- Chiffrement des communications (HTTPS)
- Validation des tokens d'accès

### Bonnes pratiques
- Ne jamais exposer les clés de service côté client
- Valider toutes les entrées utilisateur
- Implémenter la limitation de taux (rate limiting)
- Auditer régulièrement les accès admin

## 📞 Support

### Compte de test
Pour tester les fonctionnalités administrateur :
- **Email** : admin@learnsmart.com
- **Mot de passe** : admin123

### Documentation API
Les endpoints REST sont documentés dans le code serveur (`/supabase/functions/server/index.tsx`)

### Résolution de problèmes
1. **Problèmes de connexion** : Vérifiez vos identifiants
2. **Flashcards qui ne se chargent pas** : Vérifiez la connexion internet
3. **Erreurs d'authentification** : Videz le cache du navigateur
4. **Problèmes de performance** : Fermez les onglets inutiles

## 🤝 Contribution

### Structure du projet
```
├── components/          # Composants React
├── supabase/functions/  # Backend API
├── styles/             # Styles CSS/Tailwind
├── utils/              # Utilitaires
└── README.md           # Documentation
```

### Conventions de code
- TypeScript strict activé
- ESLint + Prettier pour le formatage
- Commits conventionnels (feat:, fix:, docs:)
- Tests requis pour les nouvelles fonctionnalités

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier LICENSE pour plus de détails.

## 🙏 Remerciements

- **Supabase** pour l'infrastructure backend
- **Tailwind CSS** pour le système de design
- **Lucide React** pour les icônes
- **Algorithme SM-2** pour la répétition espacée
- **Technique Pomodoro** de Francesco Cirillo