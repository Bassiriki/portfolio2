# 📧 Guide de Configuration Email - Plateforme E-Learning

## 🎯 Objectif
Permettre aux participants importés via Excel de recevoir un email avec un lien pour créer leur mot de passe et accéder à leur dashboard.

---

## ⚙️ Option 1 : Gmail SMTP (Recommandé pour débuter)

### ✅ Avantages
- **Gratuit** jusqu'à 500 emails/jour
- **Facile** à configurer
- **Fiable** et rapide
- Parfait pour les tests et petites organisations

### 📝 Étapes de Configuration

#### 1. Activer la Validation en Deux Étapes
1. Allez sur https://myaccount.google.com/security
2. Cliquez sur "Validation en deux étapes"
3. Suivez les instructions pour l'activer

#### 2. Générer un Mot de Passe d'Application
1. Retournez sur https://myaccount.google.com/security
2. Cliquez sur "Mots de passe des applications"
3. Sélectionnez "Autre (nom personnalisé)"
4. Tapez "Plateforme E-Learning" comme nom
5. Cliquez sur "Générer"
6. **Copiez le mot de passe de 16 caractères** (exemple: `abcd efgh ijkl mnop`)

#### 3. Configurer le fichier `.env`
Ajoutez ces lignes dans votre fichier `.env` :

```env
# Configuration Email Gmail
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre.email@gmail.com
SMTP_PASS=abcdefghijklmnop
SMTP_FROM_NAME=Plateforme E-Learning

# URL du frontend
FRONTEND_URL=http://localhost:5173

# JWT Secret
JWT_SECRET=votre_secret_jwt_tres_securise
```

**⚠️ Important :**
- Remplacez `votre.email@gmail.com` par votre vrai email Gmail
- Remplacez `abcdefghijklmnop` par le mot de passe d'application généré (sans espaces)
- En production, changez `FRONTEND_URL` par votre vraie URL (ex: `https://elearning.votredomaine.com`)

---

## 🚀 Option 2 : SendGrid (Pour plus d'emails)

### ✅ Avantages
- **100 emails/jour gratuits**
- Meilleure délivrabilité
- Statistiques détaillées
- Support professionnel

### 📝 Étapes de Configuration

#### 1. Créer un Compte SendGrid
1. Allez sur https://sendgrid.com/
2. Créez un compte gratuit
3. Vérifiez votre email

#### 2. Créer une Clé API
1. Allez dans **Settings** → **API Keys**
2. Cliquez sur **Create API Key**
3. Donnez un nom : "E-Learning Platform"
4. Sélectionnez **Full Access**
5. Cliquez sur **Create & View**
6. **Copiez la clé API** (vous ne pourrez plus la voir après)

#### 3. Configurer le fichier `.env`
```env
# Configuration Email SendGrid
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=votre_cle_api_sendgrid
SMTP_FROM_NAME=Plateforme E-Learning

FRONTEND_URL=http://localhost:5173
JWT_SECRET=votre_secret_jwt_tres_securise
```

---

## 📧 Comment ça Fonctionne ?

### 1. **Import Excel de Participants**
```
Admin importe un fichier Excel avec :
- Nom
- Prénom  
- Email
- Téléphone
- etc.
```

### 2. **Création Automatique des Comptes**
```
Le système crée les comptes utilisateurs avec :
- Email comme identifiant
- Mot de passe temporaire (non communiqué)
- Statut: Inactif
```

### 3. **Envoi Automatique des Emails**
```
Chaque participant reçoit un email avec :
- Lien de création de mot de passe
- Token JWT valide 24h
- Instructions de connexion
```

### 4. **Création du Mot de Passe**
```
Le participant :
1. Clique sur le lien dans l'email
2. Arrive sur /setup-password?token=xxx
3. Crée son mot de passe (min 6 caractères)
4. Son compte devient actif
```

### 5. **Connexion au Dashboard**
```
Le participant peut maintenant :
- Se connecter avec son email et mot de passe
- Accéder à son dashboard
- Voir ses cours
- Commencer sa formation
```

---

## 🧪 Test de Configuration

### 1. Tester l'Envoi d'Email
Créez un fichier `test-email.ts` :

```typescript
import { sendPasswordSetupEmail } from './src/services/emailService';

async function testEmail() {
  try {
    await sendPasswordSetupEmail(
      'votre.email.test@gmail.com',
      'amadou',
      'Cisse',
      'test-user-id-123',
      'Organisation Test'
    );
    console.log('✅ Email envoyé avec succès !');
  } catch (error) {
    console.error('❌ Erreur:', error);
  }
}

testEmail();
```

Exécutez :
```bash
npx ts-node test-email.ts
```

### 2. Vérifier la Réception
- Vérifiez votre boîte de réception
- Vérifiez aussi les **spams** (la première fois)
- Cliquez sur le lien pour tester

---

## 🔧 Dépannage

### Problème : "Invalid login: 535-5.7.8 Username and Password not accepted"
**Solution :**
- Vérifiez que la validation en deux étapes est activée
- Utilisez un mot de passe d'application, pas votre mot de passe Gmail
- Vérifiez qu'il n'y a pas d'espaces dans le mot de passe

### Problème : "Connection timeout"
**Solution :**
- Vérifiez votre connexion internet
- Vérifiez que le port 587 n'est pas bloqué par un firewall
- Essayez le port 465 avec `secure: true`

### Problème : Les emails arrivent dans les spams
**Solution :**
- Demandez aux utilisateurs d'ajouter votre email aux contacts
- Utilisez SendGrid pour une meilleure délivrabilité
- Configurez SPF et DKIM (avancé)

---

## 📊 Limites et Recommandations

### Gmail SMTP
- ✅ **Limite :** 500 emails/jour
- ✅ **Idéal pour :** Tests, petites organisations (<50 utilisateurs/jour)
- ⚠️ **Attention :** Peut être bloqué si trop d'emails en peu de temps
ladmin peut voir le joi et modifier et supprimer 
et ajouter une durree de debut et de fin au moment de lajout aussi 
### SendGrid
- ✅ **Limite :** 100 emails/jour (gratuit)
- ✅ **Idéal pour :** Production, organisations moyennes
- ✅ **Avantages :** Statistiques, meilleure délivrabilité

### Mailgun
- ✅ **Limite :** 5000 emails/mois (gratuit)
- ✅ **Idéal pour :** Production, grandes organisations
- ✅ **Avantages :** Très fiable, bon support

---

## 🎯 Prochaines Étapes

1. ✅ Choisir votre service SMTP (Gmail ou SendGrid)
2. ✅ Configurer le fichier `.env`
3. ✅ Tester l'envoi d'email
4. ✅ Créer la page frontend `/setup-password`
5. ✅ Tester le flux complet
6. ✅ Former les admins à l'import Excel

---

## 📞 Support

Si vous rencontrez des problèmes :
1. Vérifiez les logs du serveur
2. Testez avec un seul email d'abord
3. Vérifiez la configuration `.env`
4. Consultez la documentation de votre service SMTP

**Bon courage ! 🚀**
