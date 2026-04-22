import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
dotenv.config();
//import cors from 'cors';
import cors from "cors";
import attemptRoutes from './routes/attemptroute';
import authroutes from './routes/auth.routes';
import categorieRoute from './routes/categorieroute';
import certificateRoutes from './routes/certificateRoutes';
import completionRoutes from './routes/completionRoutes';
import contactRoutes from './routes/contactRoutes';
import contentRoutes from './routes/contentRoutes';
import coursRoute from './routes/coursroute';
import forgotPasswordRoutes from './routes/forgotPasswordRoutes';
import joiRoutes from './routes/joiRoutes';
import moduleRoutes from './routes/moduleRoutes';
import notificationRoutes from './routes/notificationRoutes';
import organizationRoutes from './routes/organizationRoutes';
import participantImportRoutes from './routes/participantImportRoutes';
import partnerRoutes from './routes/partnerRoutes';
import passwordSetupRoutes from './routes/passwordSetupRoutes';
import publicRoutes from './routes/publicRoutes';
import quizroute from './routes/quizroutes';
import salleCoursRoutes from './routes/salleCoursRoutes';
import salleParticipantRoutes from './routes/salleParticipantRoutes';
import salleRoutes from './routes/salleRoutes';
import statsRoutes from './routes/statsRoutes';
import uploadRoutes from './routes/uploadRoutes';
import userCoursRoutes from './routes/userCoursRoutes';
import userroute from './routes/userroute';
import { MinioService } from './service/minioService';




const app = express();
app.use(cors());
app.use(express.json());

// 🔥 Sécurité : Intercepter les URL malformées AVANT tout traitement (fix crash %c0)
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Si l'erreur est un problème de décodage URI venant d'Express/BodyParser en amont
    if (err instanceof URIError) {
        console.error("⚠️ URL Malformée bloquée dès l'entrée :", err.message);
        return res.status(400).send("Bad Request: Malformed URI");
    }
    next(err);
});

// Aussi attraper les erreurs qui pourraient survenir lors du parsing de l'URL elle-même dans une étape précoce si possible,
// mais Express gère souvent cela via le middleware d'erreur.
// Cependant, pour être sûr, on ajoute un middleware qui check req.url manuellement si besoin,
// mais le Error Handler ci-dessus est la méthode standard pour catcher les erreurs de query parser.

// Crée le dossier uploads/videos si n'existe pas
const uploadDir = path.join(process.cwd(), 'uploads/videos');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Manual route for video debugging
app.get("/uploads/videos/:filename", (req, res) => {
    const filePath = path.join(process.cwd(), "uploads/videos", req.params.filename);
    console.log("🔍 Requesting video:", filePath);
    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        console.error("❌ Video not found at:", filePath);
        res.status(404).send("File not found");
    }
});



app.use('/api/cours', coursRoute);
app.use('/api/categorie', categorieRoute);
app.use('/api/quiz', quizroute);
app.use("/api/auth", authroutes);
app.use('/api/user', userroute);
app.use("/api/quiz", attemptRoutes);

app.use("/api/usercourses", userCoursRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/joi", joiRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/salles", salleRoutes);
app.use("/api", salleParticipantRoutes);
app.use("/api", salleCoursRoutes);

//cours contenu 1 etcc
app.use("/api", moduleRoutes);
app.use("/api", contentRoutes);
app.use("/api", completionRoutes);

// Import/Export participants et création de mot de passe
app.use("/api/participants", participantImportRoutes);
app.use("/api/password", passwordSetupRoutes);
app.use("/api/forgot-password", forgotPasswordRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/partners", partnerRoutes);
app.use("/api/contact", contactRoutes);



const clientBuildPath = path.join(__dirname, "..", "dist");
app.use(express.static(clientBuildPath));

app.all(/.*/, (req, res) => {
    res.sendFile(path.join(clientBuildPath, "index.html"));
});

// Middleware global de gestion d'erreurs (fallback)
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("❌ Erreur Serveur non gérée :", err);
    res.status(500).send("Internal Server Error");
});

//Exemple Express
//app.post("/api/quiz/:id/attempt", attemptRoutes);   




const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    console.log(`🚀 Serveur démarré sur le port ${PORT}`);
    console.log(`📂 Dossier racine (CWD): ${process.cwd()}`);

    // Initialiser le bucket MinIO
    await MinioService.initBucket();
});
