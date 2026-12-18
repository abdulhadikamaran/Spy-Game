import sharp from "sharp";
import { stat } from "node:fs/promises";

for (const name of ["spy-monument", "sixur-spy", "secret-envelope"]) {
  const source = `public/art/${name}.png`;
  const target = `public/art/${name}.webp`;
  const { width, height } = await sharp(source).metadata();
  await sharp(source)
    .resize({
      width: 720,
      height: 800,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toFile(target);
  const original = (await stat(source)).size;
  const optimized = (await stat(target)).size;
  console.log(
    `${name}: ${width}x${height}, ${original} → ${optimized} bytes (${Math.round((1 - optimized / original) * 100)}% smaller)`,
  );
}
