import sharp from "sharp";

// Reuse the existing artwork, with opaque squares so the OS can apply its own mask.
const character = await sharp("public/art/sixur-spy.png").trim().toBuffer();
for (const [name, size, scale] of [
  ["sixur-192.png", 192, 0.86],
  ["sixur-512.png", 512, 0.86],
  ["sixur-maskable-512.png", 512, 0.6],
  ["apple-touch-icon.png", 180, 0.86],
  ["favicon-32.png", 32, 0.94],
]) {
  const art = await sharp(character)
    .resize({
      width: Math.round(size * scale),
      height: Math.round(size * scale),
      fit: "inside",
    })
    .toBuffer();
  await sharp({
    create: { width: size, height: size, channels: 3, background: "#100d0b" },
  })
    .composite([{ input: art, gravity: "centre" }])
    .png({ compressionLevel: 9, palette: true, quality: 100 })
    .toFile(`public/${name}`);
  console.log(`${name}: ${size} × ${size}`);
}
