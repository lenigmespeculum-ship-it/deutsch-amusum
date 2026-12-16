import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const publicDir = path.resolve(process.cwd(), 'public');
const svgPath = path.join(publicDir, 'icon.svg');

const maskableSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#0F172A" />
  <g transform="translate(76, 76) scale(0.703)">
    <rect x="96" y="96" width="320" height="16" rx="8" fill="#111827" />
    <rect x="96" y="116" width="320" height="16" rx="8" fill="#DC2626" />
    <rect x="96" y="136" width="320" height="16" rx="8" fill="#F59E0B" />
    <path d="M136 204 C136 184 152 172 172 172 L248 172 L248 392 L172 392 C152 392 136 378 136 358 Z" fill="#F8FAFC" />
    <path d="M376 204 C376 184 360 172 340 172 L264 172 L264 392 L340 392 C360 392 376 378 376 358 Z" fill="#E2E8F0" />
    <rect x="246" y="172" width="20" height="220" fill="#F59E0B" rx="4" />
    <circle cx="200" cy="256" r="34" fill="none" stroke="#0F172A" stroke-width="12" />
    <circle cx="312" cy="256" r="34" fill="none" stroke="#0F172A" stroke-width="12" />
    <path d="M234 256 L278 256" stroke="#0F172A" stroke-width="10" stroke-linecap="round" />
    <circle cx="200" cy="256" r="12" fill="#D97706" />
    <circle cx="312" cy="256" r="12" fill="#D97706" />
    <text x="256" y="355" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="44" fill="#0F172A">DA</text>
  </g>
</svg>`;

async function run() {
  const svgBuffer = fs.readFileSync(svgPath);
  await sharp(svgBuffer).resize(192, 192).png().toFile(path.join(publicDir, 'pwa-192x192.png'));
  await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-512x512.png'));
  await sharp(svgBuffer).resize(180, 180).png().toFile(path.join(publicDir, 'apple-touch-icon.png'));
  await sharp(Buffer.from(maskableSvg)).resize(512, 512).png().toFile(path.join(publicDir, 'pwa-maskable-512x512.png'));
  console.log('Generated all PWA PNG icons successfully.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
