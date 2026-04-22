# 🚀 Guide de Configuration du SuperAdmin

## ✅ Ce qui a été ajouté

### Backend
1. ✨ **Script de création du SuperAdmin** (`create_superadmin.ts`)
2. 🔐 **Identifiants par défaut** configurés
3. 📝 **Documentation** des identifiants (SUPERADMIN_CREDENTIALS.md)
4. ⚙️ **Script npm** pour faciliter la création

### Frontend
1. 🎨 **Dashboard SuperAdmin** déjà existant et maintenant connecté
2. 🔀 **Routes SuperAdmin** configurées
3. 🧭 **Navigation** mise à jour dans la Sidebar
4. 🔑 **Type de rôle** SUPERADMIN ajouté

---

## 📋 Instructions d'utilisation

### Étape 1: Créer le compte SuperAdmin

Depuis le dossier `Backend-HMP`, exécutez:

```bash
npm run create-superadmin
```

Ou directement:

```bash
npx ts-node create_superadmin.ts
```

### Étape 2: Connexion

Utilisez les identifiants suivants pour vous connecter:

- **📧 Email**: `superadmin@hmp.com`
- **🔑 Mot de passe**: `SuperAdmin123!`

### Étape 3: Accès au Dashboard

Une fois connecté, vous serez automatiquement redirigé vers le **Dashboard SuperAdmin** à l'adresse:
```
/dashboard/admin
```

---

## 🎯 Fonctionnalités du SuperAdmin

Le SuperAdmin a **accès complet** à toutes les fonctionnalités de la plateforme:

### 📊 Dashboard
- Vue d'ensemble des statistiques
- Nombre d'utilisateurs
- Quiz publiés
- Certificats délivrés
- Activités récentes

### 👥 Gestion des Utilisateurs
- Créer des utilisateurs (ADMIN, GESTIONNAIRE, PARTICIPANT)
- Modifier les utilisateurs
- Supprimer les utilisateurs
- Voir la liste complète

### 📚 Gestion des Cours
- Créer des cours
- Modifier des cours
- Supprimer des cours
- Assigner des cours aux participants
- Voir les assignations

### 🎯 Gestion des Quiz & JOI
- Créer des quiz
- Gérer les JOI (Jeux Olympiques Informatiques)
- Voir les résultats

### 🔔 Notifications
- Créer des notifications système
- Gérer les notifications existantes

### ⚙️ Paramètres
- Configuration de la plateforme

---

## 🔒 Sécurité

### ⚠️ IMPORTANT

**Changez le mot de passe par défaut immédiatement après la première connexion!**

Le mot de passe par défaut `SuperAdmin123!` est connu et doit être modifié pour des raisons de sécurité.

### Recommandations

1. ✅ Utilisez un mot de passe fort (minimum 12 caractères)
2. ✅ Incluez des majuscules, minuscules, chiffres et symboles
3. ✅ Ne partagez jamais vos identifiants
4. ✅ Activez l'authentification à deux facteurs (si disponible)

---

## 🆚 Hiérarchie des Rôles

```
┌─────────────────┐
│   SUPERADMIN    │ ← Accès complet à tout
└────────┬────────┘
         │
    ┌────▼────┐
    │  ADMIN  │ ← Gestion des cours, utilisateurs, quiz
    └────┬────┘
         │
  ┌──────▼──────┐
  │ GESTIONNAIRE│ ← Gestion des cours et participants
  └──────┬──────┘
         │
   ┌─────▼─────┐
   │PARTICIPANT│ ← Accès aux cours assignés
   └───────────┘
```

---

## 🛠️ Dépannage

### Le script ne fonctionne pas?

1. Vérifiez que vous êtes dans le bon dossier:
   ```bash
   cd Backend-HMP
   ```

2. Vérifiez que les dépendances sont installées:
   ```bash
   npm install
   ```

3. Vérifiez que la base de données est accessible:
   ```bash
   npx ts-node check_db.ts
   ```

### Le SuperAdmin existe déjà?

Si vous voyez le message "SuperAdmin already exists", cela signifie que le compte a déjà été créé. Vous pouvez:

1. Utiliser les identifiants existants
2. Réinitialiser le mot de passe (si vous avez un script de reset)
3. Supprimer le compte manuellement dans la base de données (⚠️ attention!)

### Impossible de se connecter?

1. Vérifiez que le backend est démarré:
   ```bash
   npm run dev
   ```

2. Vérifiez les identifiants (copier-coller pour éviter les erreurs)

3. Vérifiez les logs du backend pour voir les erreurs

---

## 📞 Support

Si vous rencontrez des problèmes, vérifiez:

1. Les logs du backend
2. La console du navigateur (F12)
3. Que la base de données est accessible
4. Que toutes les migrations Prisma sont appliquées

---

## ✨ Prochaines étapes

Après avoir créé le SuperAdmin:

1. ✅ Connectez-vous avec les identifiants par défaut
2. ✅ Changez le mot de passe
3. ✅ Créez d'autres administrateurs si nécessaire
4. ✅ Configurez la plateforme selon vos besoins
5. ✅ Créez des catégories de cours
6. ✅ Ajoutez des cours
7. ✅ Créez des utilisateurs participants

Bonne utilisation! 🎉
