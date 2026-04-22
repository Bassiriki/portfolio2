import express from "express";
//mport cors from "cors";
import coursRoutes from "./routes/coursroute";
import path from "path";

const app = express();

app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));


//app.use(cors());
app.use(express.json());

 

export default app;
