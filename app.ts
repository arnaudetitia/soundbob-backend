import express, { Application } from "express";
import cors from "cors";
import { createServer } from "http";
import { SoundsController } from "./controllers/sounds.controller";
import { Role } from "./model/enum/roles.enum";

export class App {
  app: Application;

  httpServer: any;

  soundController: SoundsController;
  constructor() {
    this.app = express();
    this.httpServer = createServer(this.app);
    this.soundController = new SoundsController();
    this.config();
    this.routes();
  }

  config() {
    const allowedOrigins = [
      "http://localhost:4200",
      "https://soundbob.onrender.com",
    ];
    this.app.use(
      cors({
        origin: (origin, callback) => {
          if (process.env.NODE_ENV === "prod") {
            if (origin && allowedOrigins.includes(origin)) callback(null, true);
            else {
              callback(new Error("Interdit"));
            }
          } else {
            callback(null, true);
          }
        },
      }),
    );
    this.app.use(express.json());
  }

  routes() {
    // HEALTH

    this.app.get("/health", async (req, res) => {
      return res.status(200).json(true);
    });

    //ADMIN
    this.app.post("/admin", async (req, res) => {
      const mdpRole = req.body.mdpRole;
      if (mdpRole.localeCompare(process.env.ADMIN_PASSWORD) === 0) {
        return res.status(200).json({ role: Role.ADMIN });
      }
      if (mdpRole.localeCompare(process.env.USER_PASSWORD) === 0) {
        return res.status(200).json({ role: Role.USER });
      }
      return res.status(403).json({ error: "Mot de passe incorrect" });
    });

    // SONS
    this.app.get("/sons", async (req, res) => {
      try {
        const allSounds = await this.soundController.getAllValidatedSounds();
        res.json(allSounds);
      } catch (error) {
        console.error("Erreur lors de la récupération des sons:", error);
        res.status(500).json({ error: "Erreur serveur" });
      }
    });

    this.app.get("/sons/pending", async (req, res) => {
      try {
        const allPendingSounds =
          await this.soundController.getAllPendingSounds();
        res.json(
          allPendingSounds.map((pendingSound) => {
            return {
              ...pendingSound,
              id: Number.parseInt(pendingSound.id),
            };
          }),
        );
      } catch (error) {
        console.error("Erreur lors de la récupération des sons:", error);
        res.status(500).json({ error: "Erreur serveur" });
      }
    });

    this.app.put("/sons/pending/:idSound/validate", async (req, res) => {
      try {
        const idSound = Number.parseInt(req.params.idSound);
        await this.soundController.validatePendingSound(idSound);
        res.json(true);
      } catch (error) {
        console.error("Erreur lors de la récupération des sons:", error);
        res.status(500).json({ error: "Erreur serveur" });
      }
    });
  }

  public listen(port: number): void {
    this.httpServer.listen(port, () => {
      console.log(`🚀 Serveur en classe tournant sur http://localhost:${port}`);
    });
  }
}
