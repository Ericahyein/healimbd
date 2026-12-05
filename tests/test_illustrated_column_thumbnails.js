const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const sharp = require('sharp');
const {
  THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT, FONT_PATH,
  YELLOW_COLOR, WHITE_COLOR, GREEN_COLOR, generateSvgOverlay, compositeThumbnail
} = require('../scripts/auto_column/thumbnail_engine');
const { buildImagePrompt, buildFallbackImagePrompt } = require('../scripts/auto_column/ai_generator');

async function run() {
  assert.deepStrictEqual([THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT], [1024, 1024]);
  assert(fs.existsSync(FONT_PATH), 'The supplied BM DoHyeon font must be bundled');
  const svg = generateSvgOverlay('가슴 두근거림', '호흡곤란·불안감', '공황장애');
  assert(svg.includes("font-family:'BM DoHyeon'"));
  for (const color of [YELLOW_COLOR, WHITE_COLOR, GREEN_COLOR]) assert(svg.includes(`fill="${color}"`));
  assert(svg.includes('text-anchor:middle'));
  assert(svg.includes('stroke="#000000"'));
  assert(svg.includes('stroke="#31BF38"'));
  assert(svg.includes('AI 활용'));
  assert(!svg.includes('성남 공황장애'));

  const prompt = buildImagePrompt('panic', '공황장애', 'palpitation', '갑자기 숨이 막히고 심장이 뛸 때', 'adult');
  assert(prompt.includes('photograph') && prompt.includes('Korean adult'));
  assert(prompt.includes('central area of a square crop'));
  assert(prompt.includes('갑자기 숨이 막히고 심장이 뛸 때'));
  const childPrompt = buildFallbackImagePrompt('tic', '틱장애', 'school-stress', '학교 스트레스', 'child');
  assert(childPrompt.includes('Korean school-age child'));
  assert(childPrompt.includes('photograph'));

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'healim-square-thumb-'));
  try {
    const jpg = path.join(dir, 'sample.jpg');
    await compositeThumbnail({
      outputPath: jpg,
      yellowText: '가슴 두근거림', whiteText: '호흡곤란·불안감', greenText: '공황장애'
    });
    const image = sharp(jpg);
    const webp = sharp(jpg.replace(/\.jpg$/, '.webp'));
    assert.deepStrictEqual([(await image.metadata()).width, (await image.metadata()).height], [1024, 1024]);
    assert.strictEqual((await webp.metadata()).format, 'webp');
    const framePixel = await image.extract({ left: 15, top: 15, width: 1, height: 1 }).raw().toBuffer();
    assert(framePixel[1] > framePixel[0] * 2 && framePixel[1] > framePixel[2] * 2,
      'green frame should be visible at the reference inset');
    const longLine = generateSvgOverlay('짧은 문구', '과민성대장증후군 증상에 대한 질문', '과민성대장증후군');
    assert(/font-size="5\d"/.test(longLine), 'long lines should shrink to fit the safe width');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log('✅ Square DoHyeon column thumbnail JPG/WebP, layout, and photo prompt verified.');
}
run().catch(error => { console.error(error); process.exit(1); });
