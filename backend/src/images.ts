import { BadRequestException } from '@nestjs/common';

const KINDS = [
  {
    type: 'image/jpeg',
    extension: 'jpg',
    matches: (b: Buffer) =>
      b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
  },
  {
    type: 'image/png',
    extension: 'png',
    matches: (b: Buffer) =>
      b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  },
  {
    type: 'image/webp',
    extension: 'webp',
    matches: (b: Buffer) =>
      b.toString('latin1', 0, 4) === 'RIFF' &&
      b.toString('latin1', 8, 12) === 'WEBP',
  },
];

export const IMAGE_LIMIT = { limits: { fileSize: 4_000_000, files: 1 } };

/** Goes by the file's own first bytes, not the type the sender claims. */
export function imageKind(file: Express.Multer.File | undefined) {
  const kind = file && KINDS.find(({ matches }) => matches(file.buffer));
  if (!kind) throw new BadRequestException('Send a JPG, PNG or WebP picture.');
  return { buffer: file.buffer, type: kind.type, extension: kind.extension };
}
