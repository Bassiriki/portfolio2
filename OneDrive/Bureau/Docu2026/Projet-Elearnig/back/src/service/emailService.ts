import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const JWT_SECRET = process.env.JWT_SECRET || 'secret123';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Configuration du transporteur email
console.log("📧 SMTP Config:", {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    passLength: process.env.SMTP_PASS ? process.env.SMTP_PASS.length : 0
});

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false, // true pour 465, false pour autres ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

/**
 * Génère un token de création de mot de passe valide 1h
 */
export function generatePasswordSetupToken(userId: string, email: string): string {
    return jwt.sign(
        { userId, email, type: 'password_setup' },
        JWT_SECRET,
        { expiresIn: '1h' }
    );
}

/**
 * Génère un token de réinitialisation de mot de passe valide 1h
 */
export function generateForgotPasswordToken(userId: string, email: string): string {
    return jwt.sign(
        { userId, email, type: 'forgot_password' },
        JWT_SECRET,
        { expiresIn: '1h' }
    );
}

/**
 * Vérifie et décode un token (création ou réinitialisation)
 */
export function verifyPasswordToken(token: string, type: 'password_setup' | 'forgot_password'): { userId: string; email: string } | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        if (decoded.type === type) {
            return { userId: decoded.userId, email: decoded.email };
        }
        return null;
    } catch (error) {
        return null;
    }
}

/**
 * @deprecated Utilisez verifyPasswordToken à la place
 */
export function verifyPasswordSetupToken(token: string): { userId: string; email: string } | null {
    return verifyPasswordToken(token, 'password_setup');
}

/*
 * Envoie un email d'invitation avec lien de création de mot de passe
 */
export async function sendPasswordSetupEmail(
    email: string,
    firstname: string,
    lastname: string,
    userId: string,
    organizationName?: string
): Promise<void> {
    const token = generatePasswordSetupToken(userId, email);
    const setupLink = `${FRONTEND_URL}/setup-password?token=${token}`;

    const mailOptions = {
        from: `"${process.env.SMTP_FROM_NAME || 'Plateforme E-Learning'}" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Bienvenue - Créez votre mot de passe',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #3DB39E 0%, #2C6C94 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; background: #3DB39E; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
                    .button:hover { background: #2C6C94; }
                    .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
                    .info-box { background: white; padding: 15px; border-left: 4px solid #3DB39E; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎓 Bienvenue sur la plateforme HOLIMPIADE  !</h1>
                    </div>
                    <div class="content">
                        <p>Bonjour <strong>${firstname} ${lastname}</strong>,</p>
                        
                        <p>Vous avez été ajouté(e) à la plateforme e-learning${organizationName ? ` de <strong>${organizationName}</strong>` : ''}.</p>
                        
                        <div class="info-box">
                            <p><strong>📧 Votre email de connexion :</strong> ${email}</p>
                        </div>
                        
                        <p>Pour commencer, vous devez créer votre mot de passe en cliquant sur le bouton ci-dessous :</p>
                        
                        <div style="text-align: center;">
                            <a href="${setupLink}" class="button">Créer mon mot de passe</a>
                        </div>
                        
                        <p style="font-size: 12px; color: #666;">
                            Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :<br>
                            <a href="${setupLink}">${setupLink}</a>
                        </p> 
                        <p><strong>⚠️ Important :</strong> Ce lien est valide pendant 24 heures.</p>
                        
                        <p>Une fois votre mot de passe créé, vous pourrez accéder à tous vos cours et contenus de formation.</p>
 
                        <p>À bientôt sur la plateforme !</p>
                    </div>
                    <div class="footer">
                        <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `
Bonjour ${firstname} ${lastname},

Vous avez été ajouté(e) à la plateforme e-learning${organizationName ? ` de ${organizationName}` : ''}.

Votre email de connexion : ${email}

Pour créer votre mot de passe, cliquez sur ce lien :
${setupLink}

Ce lien est valide pendant 24 heures.

À bientôt sur la plateforme !
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`  Email envoyé à ${email}`);
    } catch (error) {
        console.error(`  Erreur envoi email à ${email}:`, error);
        throw new Error(`Impossible d'envoyer l'email à ${email}`);
    }
}

/**
 * Envoie un email de réinitialisation de mot de passe
 */
export async function sendForgotPasswordEmail(
    email: string,
    firstname: string,
    lastname: string,
    userId: string
): Promise<void> {
    const token = generateForgotPasswordToken(userId, email);
    const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`;

    const mailOptions = {
        from: `"${process.env.SMTP_FROM_NAME || 'Plateforme E-Learning'}" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Réinitialisation de votre mot de passe',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #2E5A8A 0%, #48B89F 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; background: #2E5A8A; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
                    .button:hover { background: #254970; }
                    .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🔑 Réinitialisation de mot de passe</h1>
                    </div>
                    <div class="content">
                        <p>Bonjour <strong>${firstname} ${lastname}</strong>,</p>
                        
                        <p>Vous avez demandé la réinitialisation de votre mot de passe pour votre compte HOLIMPIADE.</p>
                        
                        <p>Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe :</p>
                        
                        <div style="text-align: center;">
                            <a href="${resetLink}" class="button">Réinitialiser mon mot de passe</a>
                        </div>
                        
                        <p style="font-size: 12px; color: #666;">
                            Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email. Votre mot de passe actuel restera inchangé.
                        </p>
                        
                        <p><strong>⚠️ Important :</strong> Ce lien est valide pendant 1 heure.</p>
                        
                        <p>À bientôt sur la plateforme !</p>
                    </div>
                    <div class="footer">
                        <p>Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
                    </div>
                </div>
            </body>
            </html>
        `,
        text: `
Bonjour ${firstname} ${lastname},

Vous avez demandé la réinitialisation de votre mot de passe pour votre compte HOLIMPIADE.

Pour choisir un nouveau mot de passe, cliquez sur ce lien :
${resetLink}

Ce lien est valide pendant 1 heure.

Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet email.

À bientôt sur la plateforme !
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`  Email de réinitialisation envoyé à ${email}`);
    } catch (error) {
        console.error(`  Erreur envoi email réinitialisation à ${email}:`, error);
        throw new Error(`Impossible d'envoyer l'email à ${email}`);
    }
}

/**
 * Envoie des emails en masse avec gestion des erreurs
  
 */
export async function sendBulkPasswordSetupEmails(
    users: Array<{ email: string; firstname: string; lastname: string; userId: string }>,
    organizationName?: string
): Promise<{ success: string[]; failed: string[] }> {
    const results = { success: [] as string[], failed: [] as string[] };

    for (const user of users) {
        try {
            await sendPasswordSetupEmail(
                user.email,
                user.firstname,
                user.lastname,
                user.userId,
                organizationName
            );
            results.success.push(user.email);
            // Petit délai pour éviter de surcharger le serveur SMTP
            await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
            results.failed.push(user.email);
        }
    }

    return results;
}

/**
 * Envoie un email de contact depuis le formulaire landing page
 */
export async function sendContactEmail(
    name: string,
    email: string,
    subject: string,
    message: string
): Promise<void> {
    const mailOptions = {
        from: `"${name} (Contact)" <${process.env.SMTP_USER}>`,
        replyTo: email,
        to: 'contact@holicorp.pro',
        subject: `[Contact] ${subject}`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9f9f9;">
                <h2 style="color: #2E6F97;">Nouveau message de contact</h2>
                <div style="background-color: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <p><strong>Nom :</strong> ${name}</p>
                    <p><strong>Email :</strong> ${email}</p>
                    <p><strong>Sujet :</strong> ${subject}</p>
                    <hr style="border: 1px solid #eee; margin: 20px 0;" />
                    <p><strong>Message :</strong></p>
                    <div style="white-space: pre-wrap; color: #333;">${message}</div>
                </div>
            </div>
        `,
        text: `
Nouveau message de contact

Nom : ${name}
Email : ${email}
Sujet : ${subject}

Message :
${message}
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email de contact envoyé par ${email}`);
    } catch (error) {
        console.error(`Erreur envoi email contact par ${email}:`, error);
        throw new Error(`Impossible d'envoyer l'email de contact`);
    }
}
