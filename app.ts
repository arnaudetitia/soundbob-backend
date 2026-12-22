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
    this.app.use(cors());
    this.app.use(express.json());
  }

  routes() {
    //ADMIN
    this.app.post("/admin", async (req, res) => {
      const mdpRole = req.body.mdpRole;
      if (mdpRole.localCompare(process.env.USER_PASSWORD) === 0) {
        return res.status(200).json({ role: Role.USER });
      }
      if (mdpRole.localCompare(process.env.ADMIN_PASSWORD) === 0) {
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
  }

  public listen(port: number): void {
    this.httpServer.listen(port, () => {
      console.log(`🚀 Serveur en classe tournant sur http://localhost:${port}`);
    });
  }
}
