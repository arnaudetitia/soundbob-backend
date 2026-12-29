import database = require("../database");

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
}
