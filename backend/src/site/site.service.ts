import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Database } from '../database.js';
import { PhotoStorage } from '../storage/photo-storage.js';
import type { NewPhotoDto, StoryDto } from './site.dto.js';

export type Photo = {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
};

const PHOTO = 'id, src, alt, width, height';

@Injectable()
export class SiteService {
  private readonly logger = new Logger(SiteService.name);

  constructor(
    private readonly db: Database,
    private readonly storage: PhotoStorage,
  ) {}

  async site() {
    const [[story], photos] = await Promise.all([
      this.db.query<StoryDto>('SELECT text, reference FROM story WHERE id = 1'),
      this.photos(),
    ]);
    return { story, photos };
  }

  photos() {
    return this.db.query<Photo>(
      `SELECT ${PHOTO} FROM photos ORDER BY position, id`,
    );
  }

  async saveStory({ text, reference }: StoryDto) {
    await this.db.query(
      'UPDATE story SET text = $1, reference = $2 WHERE id = 1',
      [text, reference],
    );
    return { text, reference };
  }

  async addPhoto(
    picture: { buffer: Buffer; type: string; extension: string },
    { alt, width, height }: NewPhotoDto,
  ) {
    const { file, src } = await this.storage.save(picture);
    await this.db.query(
      `INSERT INTO photos (src, alt, width, height, file, position)
       SELECT $1, $2, $3, $4, $5, COALESCE(MAX(position) + 1, 0) FROM photos`,
      [src, alt, width, height, file],
    );
    return this.photos();
  }

  async describePhoto(id: string, alt: string) {
    this.found(
      await this.db.query(
        'UPDATE photos SET alt = $2 WHERE id = $1 RETURNING id',
        [id, alt],
      ),
    );
    return this.photos();
  }

  async removePhoto(id: string) {
    const [{ file }] = this.found(
      await this.db.query<{ file: string | null }>(
        'DELETE FROM photos WHERE id = $1 RETURNING file',
        [id],
      ),
    );
    if (file) {
      // The photo is already off the website, so a leftover file is only worth a note.
      await this.storage
        .remove(file)
        .catch((error: Error) =>
          this.logger.warn(`${file} wasn't deleted: ${error.message}`),
        );
    }
    return this.photos();
  }

  async movePhoto(id: string, by: -1 | 1) {
    await this.db.transaction(async (query) => {
      const ids = (
        await query<{ id: string }>(
          'SELECT id FROM photos ORDER BY position, id FOR UPDATE',
        )
      ).map((p) => p.id);
      const from = ids.indexOf(id);
      if (from < 0) throw new NotFoundException('That photo no longer exists.');
      const to = from + by;
      if (to < 0 || to >= ids.length) return;
      [ids[from], ids[to]] = [ids[to], ids[from]];
      for (const [position, photo] of ids.entries()) {
        await query('UPDATE photos SET position = $2 WHERE id = $1', [
          photo,
          position,
        ]);
      }
    });
    return this.photos();
  }

  private found<T>(rows: T[]) {
    if (!rows.length)
      throw new NotFoundException('That photo no longer exists.');
    return rows;
  }
}
