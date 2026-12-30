import express, { Application } from "express";
import cors from "cors";
import path from "path";
import { createServer } from "http";
import { SoundsController } from "./controllers/sounds.controller";
import { Role } from "./model/enum/roles.enum";

export class App {
  app: Application;

  httpServer: any;
  upload: any;

  soundController: SoundsController;
  constructor() {
    this.app = express();
    this.httpServer = createServer(this.app);
    this.soundController = new SoundsController();
    this.config();
    this.configureStorage();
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

  configureStorage() {
    const multer = require("multer");
    this.upload = multer({ storage: multer.memoryStorage() });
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

    this.app.post(
      "/sons/pending",
      this.upload.fields([
        { name: "sonFile", maxCount: 1 },
        { name: "imageFile", maxCount: 1 },
      ]),
      async (req, res) => {
        try {
          const sound = JSON.parse(req.body.sound);
          const files = (
            req as typeof req & {
              files?: Record<
                string,
                { originalname: string; buffer: Buffer }[]
              >;
            }
          ).files;
          const soundFile = files?.sonFile?.[0];
          const imageFile = files?.imageFile?.[0];
          if (soundFile) {
            if (path.extname(soundFile.originalname).toLowerCase() !== ".mp3") {
              return res
                .status(400)
                .json({ error: "Le fichier son doit être un MP3" });
            }

            await this.soundController.uploadSoundFile(
              path.parse(soundFile.originalname).name,
              soundFile.buffer,
            );
          }
          if (imageFile) {
            const imageExtension = path
              .extname(imageFile.originalname)
              .toLowerCase();
            if (![".jpg", ".jpeg", ".png"].includes(imageExtension)) {
              return res.status(400).json({
                error: "Le fichier image doit être soit un JPG soit un PNG",
              });
            }

            const contentType =
              imageExtension === ".png" ? "image/png" : "image/jpeg";
            await this.soundController.uploadImageFile(
              path.parse(imageFile.originalname).name,
              imageFile.buffer,
              contentType,
            );
          }
          await this.soundController.insertNewSound(sound);
          const allSounds = await this.soundController.getAllValidatedSounds();
          res.json(allSounds);
        } catch (error) {
          console.error("Erreur lors de l'ajout d'un son : ", error);
          res.status(500).json({ error: "Erreur serveur" });
        }
      },
    );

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
