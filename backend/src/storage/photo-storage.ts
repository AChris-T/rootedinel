import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Inject, Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { CONFIG, type Config } from '../config.js';

const BUCKET = 'photos';
type Picture = { buffer: Buffer; type: string; extension: string };

/** Uploaded photos: in Supabase Storage, or in a local folder while developing. */
@Injectable()
export class PhotoStorage {
  private readonly bucket;
  private readonly client;
  /** Served at /api/uploads when Supabase isn't set up. */
  readonly folder: string;

  constructor(@Inject(CONFIG) config: Config) {
    this.client =
      config.supabase &&
      createClient(config.supabase.url, config.supabase.key, {
        auth: { persistSession: false },
      });
    this.bucket = this.client?.storage.from(BUCKET);
    this.folder = join(
      process.cwd(),
      config.dataDir ?? '.data/test',
      'uploads',
    );
  }

  async start() {
    if (!this.client) return;
    const { error: missing } = await this.client.storage.getBucket(BUCKET);
    if (!missing) return;
    const { error } = await this.client.storage.createBucket(BUCKET, {
      public: true,
    });
    if (error)
      throw new Error(
        `Supabase photo storage can't be reached: ${error.message}`,
      );
  }

  async save({ buffer, type, extension }: Picture) {
    const file = `${randomUUID()}.${extension}`;
    if (!this.bucket) {
      await mkdir(this.folder, { recursive: true });
      await writeFile(join(this.folder, file), buffer);
      return { file, src: `/api/uploads/${file}` };
    }
    const { error } = await this.bucket.upload(file, buffer, {
      contentType: type,
      cacheControl: '31536000',
    });
    if (error) throw error;
    return { file, src: this.bucket.getPublicUrl(file).data.publicUrl };
  }

  async remove(file: string) {
    if (!this.bucket) return rm(join(this.folder, file), { force: true });
    const { error } = await this.bucket.remove([file]);
    if (error) throw error;
  }
}
