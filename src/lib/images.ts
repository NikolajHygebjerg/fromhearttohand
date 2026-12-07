import sharp from "sharp";

const MAX_BYTES = 200 * 1024;

const photoSteps = [
  { edge: 1600, quality: 80 },
  { edge: 1600, quality: 74 },
  { edge: 1400, quality: 76 },
  { edge: 1400, quality: 68 },
  { edge: 1200, quality: 72 },
  { edge: 1200, quality: 64 },
  { edge: 1000, quality: 68 },
  { edge: 900, quality: 62 },
  { edge: 800, quality: 60 },
];

export class ImageFitError extends Error {
  constructor(message = "Billedet kunne ikke bruges. Prøv et andet jpg, png eller webp.") {
    super(message);
    this.name = "ImageFitError";
  }
}

async function encode(input: Buffer, edge: number, quality: number, logo: boolean) {
  const pipeline = sharp(input, { failOn: "none", animated: false }).rotate();
  pipeline.resize(
    logo
      ? { width: 720, height: 220, fit: "inside", withoutEnlargement: true }
      : { width: edge, height: edge, fit: "inside", withoutEnlargement: true },
  );
  return pipeline.webp({ quality, alphaQuality: Math.min(quality, 90), effort: 4 }).toBuffer();
}

export async function fitWebImage(input: Buffer, kind: "photo" | "logo" = "photo") {
  try {
    const meta = await sharp(input, { failOn: "none" }).metadata();
    if (!meta.width || !meta.height) throw new ImageFitError();
  } catch (error) {
    if (error instanceof ImageFitError) throw error;
    throw new ImageFitError();
  }

  if (kind === "logo") {
    let quality = 86;
    let bytes = await encode(input, 720, quality, true);
    while (bytes.length > MAX_BYTES && quality > 60) {
      quality -= 8;
      bytes = await encode(input, 720, quality, true);
    }
    if (bytes.length > MAX_BYTES) throw new ImageFitError("Logoet kunne ikke gøres lille nok.");
    return { bytes, mime: "image/webp" as const };
  }

  let bytes = Buffer.alloc(0);
  for (const step of photoSteps) {
    bytes = await encode(input, step.edge, step.quality, false);
    if (bytes.length <= MAX_BYTES) return { bytes, mime: "image/webp" as const };
  }
  throw new ImageFitError("Billedet kunne ikke gøres lille nok uden at miste for meget.");
}
