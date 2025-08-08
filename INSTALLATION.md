# Guide d'Installation - LearnSmart

Ce guide détaille les étapes d'installation et de configuration de la plateforme LearnSmart.

## 📋 Prérequis système

### Environnement de développement
- **Node.js** : version 18.x ou supérieure
- **npm** ou **yarn** : gestionnaire de paquets
- **Git** : pour le contrôle de version
- **Éditeur de code** : VS Code recommandé

### Services externes requis
- **Compte Supabase** : pour la base de données et l'authentification
- **Domaine** (optionnel) : pour le déploiement en production

## 🚀 Installation étape par étape

### Étape 1 : Clonage du projet
```bash
# Cloner le repository
git clone [URL_DU_REPOSITORY] learnsmart
cd learnsmart

# Vérifier la structure des fichiers
ls -la
```

### Étape 2 : Installation des dépendances
```bash
# Avec npm
npm install

# Ou avec yarn
yarn install

# Vérifier l'installation
npm list --depth=0
```

### Étape 3 : Configuration Supabase

#### 3.1 Créer un projet Supabase
1. Visitez [supabase.com](https://supabase.com)
2. Créez un nouveau projet
3. Notez l'URL et les clés d'API

#### 3.2 Configuration des variables d'environnement
```bash
# Créer le fichier de configuration
cp .env.example .env.local

# Éditer le fichier .env.local
nano .env.local
```

Contenu du fichier `.env.local` :
```env
# Configuration Supabase
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_ANON_KEY=votre_cle_anonyme_publique
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role_privee

# Configuration optionnelle
NODE_ENV=development
```

⚠️ **Sécurité** : Ne jamais commiter le fichier `.env.local`

### Étape 4 : Configuration de la base de données

#### 4.1 Structure automatique
L'application utilise un système KV store qui se configure automatiquement au premier lancement.

#### 4.2 Création du compte administrateur
```bash
# Lancer l'application
npm run dev

# Dans un autre terminal, créer l'admin
curl -X POST http://localhost:3000/api/admin/setup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@learnsmart.com",
    "password": "admin123",
    "nom": "Admin",
    "prenom": "Super"
  }'
```

### Étape 5 : Vérification de l'installation

#### 5.1 Lancement du serveur de développement
```bash
npm run dev
```

L'application devrait être accessible sur `http://localhost:3000`

#### 5.2 Tests de fonctionnement
1. **Page d'accueil** : Vérifiez que la landing page s'affiche
2. **Inscription** : Créez un compte étudiant
3. **Connexion** : Testez la connexion
4. **Flashcards** : Créez une première flashcard
5. **Admin** : Connectez-vous avec le compte admin

## 🛠️ Configuration avancée

### Build de production
```bash
# Créer le build
npm run build

# Tester le build localement
npm run preview
```

### Variables d'environnement de production
```env
NODE_ENV=production
SUPABASE_URL=https://votre-projet.supabase.co
SUPABASE_ANON_KEY=votre_cle_anonyme
```

### Configuration Supabase pour la production

#### RLS (Row Level Security)
Activez les politiques de sécurité dans Supabase :

```sql
-- Activer RLS sur les tables
ALTER TABLE kv_store_a068ca19 ENABLE ROW LEVEL SECURITY;

-- Politique pour les utilisateurs authentifiés
CREATE POLICY "Users can access their own data" ON kv_store_a068ca19
  FOR ALL USING (auth.uid()::text = (value->>'userId'));
```

#### Fonction Edge
Déployez la fonction serveur :
```bash
# Installer Supabase CLI
npm install -g supabase

# Se connecter à votre projet
supabase login
supabase link --project-ref your-project-ref

# Déployer la fonction
supabase functions deploy make-server-a068ca19
```

## 🚀 Déploiement

### Option 1 : Vercel (Recommandé)
```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel

# Configurer les variables d'environnement
vercel env add SUPABASE_URL
vercel env add SUPABASE_ANON_KEY
```

### Option 2 : Netlify
```bash
# Build
npm run build

# Déployer via Netlify CLI
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Option 3 : Docker
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build et run
docker build -t learnsmart .
docker run -p 3000:3000 learnsmart
```

## 🔧 Dépannage

### Problèmes courants

#### Erreur "Cannot connect to Supabase"
```bash
# Vérifier les variables d'environnement
echo $SUPABASE_URL
echo $SUPABASE_ANON_KEY

# Tester la connexion
curl $SUPABASE_URL/rest/v1/ \
  -H "apikey: $SUPABASE_ANON_KEY"
```

#### Erreur "Module not found"
```bash
# Nettoyer et réinstaller
rm -rf node_modules package-lock.json
npm install
```

#### Problèmes de CORS
Vérifiez la configuration CORS dans Supabase Dashboard :
- Allowed origins : `*` ou votre domaine
- Allowed headers : `content-type,authorization,x-client-info`

### Logs de debug
```bash
# Mode développement avec logs détaillés
DEBUG=* npm run dev

# Logs Supabase
supabase functions logs make-server-a068ca19
```

## 📚 Ressources supplémentaires

### Documentation officielle
- [React](https://react.dev)
- [Supabase](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Communauté
- Issues GitHub : [Lien vers issues]
- Discord : [Lien vers serveur]
- Forum : [Lien vers forum]

### Tutoriels vidéo
- Installation complète : [Lien YouTube]
- Configuration Supabase : [Lien YouTube]
- Déploiement : [Lien YouTube]

## ✅ Checklist de validation

- [ ] Node.js installé et fonctionnel
- [ ] Dépendances npm installées
- [ ] Projet Supabase créé et configuré
- [ ] Variables d'environnement définies
- [ ] Application lancée en local
- [ ] Compte admin créé
- [ ] Tests de base effectués
- [ ] Build de production fonctionnel
- [ ] Déploiement réussi (si applicable)

---

💡 **Conseil** : Gardez ce guide à portée de main et n'hésitez pas à l'adapter selon vos besoins spécifiques !