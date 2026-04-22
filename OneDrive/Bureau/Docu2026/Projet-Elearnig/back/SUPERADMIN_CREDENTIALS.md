# 🔐 Identifiants SuperAdmin par défaut

## Compte SuperAdmin

Pour créer le compte SuperAdmin, exécutez le script suivant :

```bash
npx ts-node create_superadmin.ts
```

## Identifiants par défaut

Une fois le script exécuté, vous pourrez vous connecter avec les identifiants suivants :

- **📧 Email** : `superadmin@hmp.com`
- **🔑 Mot de passe** : `SuperAdmin123!`
- **👤 Username** : `superadmin_hmp`
- **🎭 Rôle** : `SUPERADMIN`

## ⚠️ Sécurité

**IMPORTANT** : Changez ce mot de passe immédiatement après votre première connexion !

## Accès au Dashboard

Une fois connecté, vous serez redirigé vers le **Dashboard SuperAdmin** qui vous permet de :

- 📊 Visualiser les statistiques globales
- 👥 Gérer tous les utilisateurs (ADMIN, GESTIONNAIRE, PARTICIPANT)
- 📚 Gérer tous les cours et quiz
- 🎯 Superviser toutes les activités de la plateforme
- 🔔 Gérer les notifications système

## Hiérarchie des rôles

```
SUPERADMIN (Accès complet)
    ↓
ADMIN (Gestion des cours, utilisateurs, quiz)
    ↓
GESTIONNAIRE (Gestion des cours et participants)
    ↓
PARTICIPANT (Accès aux cours assignés)
```

## Commandes utiles

### Créer le SuperAdmin
```bash
npx ts-node create_superadmin.ts
```

### Réinitialiser le mot de passe (si nécessaire)
```bash
npx ts-node reset_admin_password.ts
```

### Vérifier la base de données
```bash
npx ts-node check_db.ts
```
