const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const sharp = require('sharp');

const LOGO_DEFAULT_PATH = path.join(__dirname, '../../static/images/healim-logo-white-text.png');
const FONT_PATH = path.join(__dirname, '../../assets/fonts/BMDOHYEON_TTF.TTF');
const FONT_FAMILY = 'BM DoHyeon';
const THUMBNAIL_WIDTH = 1024;
const THUMBNAIL_HEIGHT = 1024;
const YELLOW_COLOR = '#FFFC00';
const WHITE_COLOR = '#FFFFFF';
const GREEN_COLOR = '#05F802';

function verifyKoreanFontAvailable() {
  if (!fs.existsSync(FONT_PATH)) throw new Error('BM DoHyeon thumbnail font file is missing.');
  if (process.platform === 'linux') {
    const match = execFileSync('fc-match', ['-f', '%{family}', FONT_FAMILY], { encoding: 'utf8' });
    if (!match.split(',').map(s => s.trim()).includes(FONT_FAMILY)) {
      throw new Error('BM DoHyeon must be installed in fontconfig before rendering a thumbnail.');
    }
  }
  return true;
}

function escapeXml(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function fittedSize(text, desired, maxWidth, minSize) {
  // Korean glyphs are approximately one em wide in DoHyeon.
  const count = Array.from(String(text || '').trim()).reduce((sum, c) => sum + (/[\x00-\x7f]/.test(c) ? 0.55 : 1), 0);
  return Math.max(minSize, Math.min(desired, Math.floor(maxWidth / Math.max(count, 1))));
}

function generateSvgOverlay(yellowText, whiteText, greenText, width = THUMBNAIL_WIDTH, height = THUMBNAIL_HEIGHT) {
  const scale = Math.min(width, height) / 1024;
  const line = (value, color, desired, minSize, y) => {
    const fontSize = fittedSize(value, desired * scale, width * 0.86, minSize * scale);
    const stroke = Math.max(8 * scale, Math.min(16 * scale, fontSize * 0.11));
    return `<text x="${width / 2}" y="${y * scale}" class="headline" font-size="${fontSize}" fill="${color}" stroke="#000000" stroke-width="${stroke}">${escapeXml(value)}</text>`;
  };
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="heavy-text-shadow" x="-15%" y="-20%" width="130%" height="150%">
        <feDropShadow dx="0" dy="6" stdDeviation="2" flood-color="#000" flood-opacity="0.95"/>
      </filter>
      <radialGradient id="natural-vignette"><stop offset="35%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.26"/></radialGradient>
      <style>.headline{font-family:'BM DoHyeon';font-weight:400;text-anchor:middle;paint-order:stroke fill;stroke-linejoin:round;filter:url(#heavy-text-shadow)}</style>
    </defs>
    <rect width="${width}" height="${height}" fill="#000" fill-opacity="0.42"/>
    <rect width="${width}" height="${height}" fill="url(#natural-vignette)"/>
    <rect x="${15 * scale}" y="${15 * scale}" width="${width - 30 * scale}" height="${height - 30 * scale}" fill="none" stroke="#31BF38" stroke-width="${3 * scale}"/>
    ${line(yellowText, YELLOW_COLOR, 130, 50, 350)}
    ${line(whiteText, WHITE_COLOR, 140, 50, 495)}
    ${line(greenText, GREEN_COLOR, 160, 54, 688)}
    <text x="${42 * scale}" y="${height - 42 * scale}" fill="#fff" fill-opacity="0.65" font-family="sans-serif" font-size="${15 * scale}">AI 활용</text>
  </svg>`;
}

async function compositeThumbnail(options = {}) {
  const {
    bgImageBuffer, bgImagePath, outputPath, yellowText, whiteText, greenText,
    logoPath = LOGO_DEFAULT_PATH, width = THUMBNAIL_WIDTH, height = THUMBNAIL_HEIGHT
  } = options;
  if (![yellowText, whiteText, greenText].every(t => typeof t === 'string' && t.trim())) {
    throw new Error('All 3 thumbnail text lines are required.');
  }
  verifyKoreanFontAvailable();
  if (!fs.existsSync(logoPath)) throw new Error(`Thumbnail logo is missing: ${logoPath}`);

  const background = bgImageBuffer || (bgImagePath && fs.existsSync(bgImagePath) ? bgImagePath : null);
  const base = background
    ? sharp(background).resize(width, height, { fit: 'cover', position: 'centre' })
    : sharp({ create: { width, height, channels: 3, background: '#27312d' } });
  const scale = Math.min(width, height) / 1024;
  const logoWidth = Math.round(325 * scale);
  const logo = await sharp(logoPath).resize({ width: logoWidth }).toBuffer();
  const logoHeight = (await sharp(logo).metadata()).height;
  const composed = base.composite([
    { input: Buffer.from(generateSvgOverlay(yellowText, whiteText, greenText, width, height)), top: 0, left: 0 },
    { input: logo, top: height - logoHeight - Math.round(37 * scale), left: width - logoWidth - Math.round(38 * scale) }
  ]);
  const jpegBuffer = await composed.clone().jpeg({ quality: 92, progressive: true }).toBuffer();
  const webpBuffer = await composed.clone().webp({ quality: 90 }).toBuffer();
  if (outputPath) {
    await fs.promises.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.promises.writeFile(outputPath, jpegBuffer);
    await fs.promises.writeFile(outputPath.replace(/\.jpe?g$/i, '.webp'), webpBuffer);
  }
  return jpegBuffer;
}

module.exports = {
  THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, YELLOW_COLOR, WHITE_COLOR, GREEN_COLOR,
  FONT_PATH, verifyKoreanFontAvailable, generateSvgOverlay, compositeThumbnail
};
