import database = require("../database");
import { SupabaseStorageUtil } from "../utils/supabase-storage.util";

export class SoundsController {
  public async getAllValidatedSounds() {
    const pool = database.Database.getPool();
    const result = await pool.query({
      text: `
                SELECT 
                    sound.nom,
                    sound.tags,
                    sound.son,
                    sound.image,
                    sound.to_repeat
                FROM soundbob.sounds sound
                WHERE sound.is_valide IS TRUE
                ORDER BY sound.nom
            `,
    });
    return result.rows;
  }

  public async getAllPendingSounds() {
    const pool = database.Database.getPool();
    const result = await pool.query({
      text: `
                SELECT 
                    sound.id,
                    sound.nom,
                    sound.tags,
                    sound.son,
                    sound.image,
                    sound.to_repeat
                FROM soundbob.sounds sound
                WHERE sound.is_valide IS FALSE
                ORDER BY sound.nom
            `,
    });
    return result.rows;
  }

  public async validatePendingSound(idSound: number) {
    const pool = database.Database.getPool();
    await pool.query({
      text: `
        UPDATE soundbob.sounds
        SET is_valide = TRUE
        WHERE id = $1
        `,
      values: [idSound],
    });
  }

  public async insertNewSound(sound: any) {
    const pool = database.Database.getPool();
    await pool.query({
      text: `
        INSERT INTO soundbob.sounds(nom, tags, son, image, to_repeat, is_valide)
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      values: [
        sound.nom,
        sound.tags,
        sound.son,
        sound.image,
        sound.toRepeat,
        sound.isValide,
      ],
    });
  }

  public async uploadSoundFile(
    soundName: string,
    content: Buffer<ArrayBufferLike>,
  ) {
    await SupabaseStorageUtil.uploadSound(soundName, content);
  }

  public async uploadImageFile(
    imageName: string,
    content: Buffer<ArrayBufferLike>,
    contentType: "image/jpeg" | "image/png",
  ) {
    await SupabaseStorageUtil.uploadImage(imageName, content, contentType);
  }
}
