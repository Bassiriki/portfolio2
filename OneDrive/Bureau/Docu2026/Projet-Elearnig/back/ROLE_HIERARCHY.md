# Hiérarchie des Rôles - Système Multi-Tenant

## 🎯 Structure des Rôles

### 1. SUPERADMIN (Niveau le plus élevé)
**Responsabilités :**
- ✅ Créer et gérer des organisations
- ✅ Attribuer le rôle **ADMIN** aux utilisateurs
- ✅ Attribuer les rôles **GESTIONNAIRE** et **PARTICIPANT**
- ✅ Accès complet au système
- ✅ Pas lié à une organisation spécifique

**Restrictions :**
- ❌ Ne peut pas créer d'autres SUPERADMIN (seul le système peut le faire)

**Identifiants par défaut :**
- 📧 Email : `superadmin@hmp.com`
- 👤 Username : `superadmin_hmp`
- 🔑 Mot de passe : `SuperAdmin123!`

---

### 2. ADMIN (Niveau organisation)
**Responsabilités :**
- ✅ Gérer les utilisateurs de son organisation
- ✅ Attribuer le rôle **GESTIONNAIRE** aux utilisateurs
- ✅ Attribuer le rôle **PARTICIPANT** aux utilisateurs
- ✅ Créer et gérer les cours, catégories, quiz
- ✅ Gérer les notifications de l'organisation

**Restrictions :**
- ❌ **NE PEUT PAS** attribuer le rôle **ADMIN** (seul SUPERADMIN peut le faire)
- ❌ **NE PEUT PAS** attribuer le rôle **SUPERADMIN**
- ❌ Limité à son organisation uniquement

---

### 3. GESTIONNAIRE (Niveau organisation)
**Responsabilités :**
- ✅ Créer et gérer les cours
- ✅ Créer et gérer les quiz
- ✅ Assigner des cours aux participants
- ✅ Voir les statistiques des participants

**Restrictions :**
- ❌ Ne peut pas créer d'utilisateurs
- ❌ Ne peut pas gérer les rôles
- ❌ Limité à son organisation

---

### 4. PARTICIPANT (Niveau de base)
**Responsabilités :**
- ✅ Suivre les cours assignés
- ✅ Compléter les contenus
- ✅ Passer les quiz
- ✅ Voir sa progression

**Restrictions :**
- ❌ Ne peut pas créer de contenu
- ❌ Ne peut pas gérer d'autres utilisateurs
- ❌ Accès en lecture seule aux cours assignés

---

## 🔐 Règles d'Attribution des Rôles

### Qui peut attribuer quoi ?

| Rôle actuel | Peut attribuer | Ne peut PAS attribuer |
|-------------|----------------|----------------------|
| **SUPERADMIN** | ADMIN, GESTIONNAIRE, PARTICIPANT | SUPERADMIN |
| **ADMIN** | GESTIONNAIRE, PARTICIPANT | ADMIN, SUPERADMIN |
| **GESTIONNAIRE** | ❌ Aucun | Tous |
| **PARTICIPANT** | ❌ Aucun | Tous |

---

## 📋 Flux de Création d'Utilisateurs

### Scénario 1 : SUPERADMIN crée un ADMIN
```
1. SUPERADMIN se connecte
2. Crée une organisation (ex: "ESGIC")
3. Crée un utilisateur avec role="ADMIN" dans cette organisation
4. L'ADMIN peut maintenant gérer son organisation
```

### Scénario 2 : ADMIN crée un GESTIONNAIRE
```
1. ADMIN se connecte
2. Crée un utilisateur avec role="GESTIONNAIRE"
3. Le GESTIONNAIRE peut créer des cours et gérer le contenu
```

### Scénario 3 : ADMIN crée un PARTICIPANT
```
1. ADMIN ou GESTIONNAIRE se connecte
2. Crée un utilisateur avec role="PARTICIPANT"
3. Assigne des cours au participant
4. Le participant peut suivre les cours
```

---

## ⚠️ Messages d'Erreur

### Tentative d'attribution de rôle non autorisée

**Si un ADMIN essaie de créer un autre ADMIN :**
```json
{
  "message": "❌ Seul un SUPERADMIN peut attribuer le rôle ADMIN"
}
```

**Si un GESTIONNAIRE essaie de créer un utilisateur :**
```json
{
  "message": "❌ Vous n'avez pas les permissions nécessaires"
}
```

---

## 🔄 Modification des Rôles

### Règles de modification
- Un utilisateur **ne peut pas** modifier son propre rôle
- Seul un **SUPERADMIN** peut promouvoir un utilisateur au rôle **ADMIN**
- Un **ADMIN** peut modifier les rôles GESTIONNAIRE ↔ PARTICIPANT dans son organisation

---

## 📝 Implémentation Technique

### Fichier : `auth.controller.ts`

```typescript
// Logique d'attribution des rôles
if (authUser && authUser.role === "SUPERADMIN" && role) {
  // SUPERADMIN peut attribuer n'importe quel rôle
  finalRole = role;
} else if (authUser && authUser.role === "ADMIN" && role) {
  // ADMIN peut attribuer GESTIONNAIRE et PARTICIPANT uniquement
  if (role === "ADMIN" || role === "SUPERADMIN") {
    return res.status(403).json({
      message: "❌ Seul un SUPERADMIN peut attribuer le rôle ADMIN"
    });
  }
  finalRole = role;
}
```

---

## ✅ Résumé

**Hiérarchie claire :**
```
SUPERADMIN (système global)
    ↓ peut créer
ADMIN (organisation)
    ↓ peut créer
GESTIONNAIRE (organisation)
    ↓ peut assigner des cours à
PARTICIPANT (organisation)
```

**Règle d'or :**
> Seul un SUPERADMIN peut attribuer le rôle ADMIN. Un ADMIN ne peut créer que des GESTIONNAIRE et PARTICIPANT.
