const sharp = require('sharp'); const fs = require('fs');
const out = '../public/';
(async () => {
  const mk = (svg, size, file, bg) => { let s = sharp(svg, { density: 800 }).resize(size, size, { fit: 'contain', background: bg || { r: 0, g: 0, b: 0, alpha: 0 } }); if (bg) s = s.flatten({ background: bg }); return s.png().toFile(out + file); };
  await mk(out + 'favicon.svg', 16, 'favicon-16.png'); await mk(out + 'favicon.svg', 32, 'favicon-32.png'); await mk(out + 'favicon.svg', 48, 'favicon-48.png');
  await mk(out + 'logo-mark.svg', 192, 'icon-192.png'); await mk(out + 'logo-mark.svg', 512, 'icon-512.png');
  // iOS / maskable: solid paper background + safe padding
  const pad = async (size, file, inner) => {
    const m = await sharp(out + 'logo-mark.svg', { density: 800 }).resize(inner, inner).png().toBuffer();
    await sharp({ create: { width: size, height: size, channels: 4, background: { r: 228, g: 228, b: 225, alpha: 1 } } }).composite([{ input: m, gravity: 'center' }]).png().toFile(out + file);
  };
  await pad(180, 'apple-touch-icon.png', 140); await pad(512, 'icon-maskable-512.png', 360);
  // social preview 1200x630: lockup on dotted paper
  const lockup = await sharp(out + 'logo.svg', { density: 900 }).resize({ width: 900 }).png().toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: { r: 228, g: 228, b: 225, alpha: 1 } } }).composite([{ input: lockup, gravity: 'center' }]).png().toFile(out + 'social-preview.png');
  console.log(fs.readdirSync(out).join(' '));
})();
