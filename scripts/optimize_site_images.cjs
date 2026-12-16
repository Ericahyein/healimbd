// Rebuild delivery variants without changing the original photos or layout.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const variants = [
  ['clinic/healim-entrance', [960]],
  ['clinic/clinic-interior-01', [600, 900]],
  ['clinic/clinic-interior-02', [600, 900]],
  ['clinic/clinic-interior-03', [450, 675, 900]],
  ['clinic/clinic-interior-04', [600, 900]],
  ['philosophy/philosophy-consult', [512, 768]],
  ['philosophy/philosophy-pulse', [512, 768]],
  ['philosophy/philosophy-acupuncture', [512, 768]],
];

(async () => {
  const destination = path.join(root, 'static/images/responsive');
  fs.mkdirSync(destination, { recursive: true });
  for (const [name, widths] of variants) {
    const source = path.join(root, 'static/images', name + '.webp');
    const meta = await sharp(source).metadata();
    for (const width of widths) {
      const height = width * meta.height / meta.width;
      if (!Number.isInteger(height)) throw new Error(name + ': variant must preserve the exact aspect ratio');
      await sharp(source).resize(width, height, { fit: 'fill', kernel: 'lanczos3' })
        .webp({ quality: 92, effort: 6 })
        .toFile(path.join(destination, path.basename(name) + '-' + width + '.webp'));
    }
  }
  // Logos retain every original pixel and their intrinsic dimensions.
  for (const name of ['healim-logo-white', 'logo']) {
    await sharp(path.join(root, 'static/images', name + '.png'))
      .webp({ lossless: true, effort: 6 })
      .toFile(path.join(destination, name + '.webp'));
  }
  for (const width of [128, 256]) {
    await sharp(path.join(root, 'static/images/user-profile-icon.webp'))
      .resize(width, width).webp({ quality: 95, effort: 6 })
      .toFile(path.join(destination, 'user-profile-icon-' + width + '.webp'));
  }
  // Small review cards keep the exact 682:1024 portrait ratio at half resolution.
  await sharp(path.join(root, 'static/images/doctor-son-profile.webp'))
    .resize(341, 512).webp({ quality: 95, effort: 6 })
    .toFile(path.join(destination, 'doctor-son-profile-341.webp'));
})().catch(error => { console.error(error); process.exitCode = 1; });
