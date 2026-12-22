import express, { Application } from "express";
import cors from "cors";
import { createServer } from "http";
import { SoundsController } from "./controllers/sounds.controller";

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
