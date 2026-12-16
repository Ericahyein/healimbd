const assert = require('assert');
const fs = require('fs');

const homeTemplates = [
  'layouts/home.html',
  'layouts/_default/home.html'
];
const header = fs.readFileSync('layouts/partials/header.html', 'utf8');

const expectedImages = [
  ['images/doctor-son.png', 682, 1024],
  ['images/clinic/healim-entrance.jpg', 1920, 1082],
  ['images/clinic/clinic-interior-01.jpg', 1200, 676],
  ['images/clinic/clinic-interior-02.jpg', 1200, 676],
  ['images/clinic/clinic-interior-03.jpg', 1200, 1600],
  ['images/clinic/clinic-interior-04.jpg', 1200, 676],
  ['images/philosophy/philosophy-consult.jpg', 1024, 768],
  ['images/philosophy/philosophy-pulse.jpg', 1024, 768],
  ['images/philosophy/philosophy-acupuncture.jpg', 1024, 768]
];

for (const templatePath of homeTemplates) {
  const home = fs.readFileSync(templatePath, 'utf8');

  for (const [path, width, height] of expectedImages) {
    const escaped = path.replace(/[.*+?^$\{\}()|[\]\\]/g, '\\$&');
    const matches = home.match(new RegExp('<img[^>]+src="\\{\\{ "' + escaped + '" \\| relURL \\}\\}"[^>]*>', 'g')) || [];
    assert(matches.length > 0, templatePath + ': ' + path + ' must be rendered');
    for (const tag of matches) {
      assert(tag.includes('width="' + width + '"'), templatePath + ': ' + path + ' must declare its intrinsic width');
      assert(tag.includes('height="' + height + '"'), templatePath + ': ' + path + ' must declare its intrinsic height');
      assert(tag.includes('loading="lazy"'), templatePath + ': ' + path + ' must remain lazy-loaded');
      assert(tag.includes('decoding="async"'), templatePath + ': ' + path + ' must decode asynchronously');
    }
  }
}

assert(header.includes('images/user-profile-icon.webp'), 'Profile icon must prefer the existing WebP asset');
assert(header.includes('loading="eager" decoding="async"'), 'Above-the-fold brand images must have explicit loading intent');
assert(header.includes('loading="lazy" decoding="async"'), 'Hidden drawer/modal brand images must remain deferred');

console.log('✅ Home image dimensions, loading intent, and WebP safeguards passed');

// Delivery changes must preserve image geometry and all existing font weights.
const sharp = require('sharp');
(async () => {
  const head = fs.readFileSync('layouts/partials/head_seo.html', 'utf8');
  assert(head.includes('if $isHome') && head.includes('fetchpriority="high"') && head.includes('images/healim_open_hand_hero.webp'), 'The home hero retains its high-priority preload');
  for (const file of ['layouts/_default/baseof.html', ...homeTemplates, 'functions/inquiry/[id].js']) {
    const source = fs.readFileSync(file, 'utf8');
    assert(source.includes('pretendard-dynamic-subset.min.css'), file + ': retain Pretendard with demand-loaded character subsets');
    assert(!source.includes('/static/pretendard.min.css'), file + ': do not reload full Korean font files');
  }
  for (const [relative, width, height] of expectedImages.slice(1)) {
    const stem = relative.split('/').pop().replace(/\.[^.]+$/, '');
    const files = fs.readdirSync('static/images/responsive').filter(file => file.startsWith(stem + '-'));
    assert(files.length, stem + ': responsive delivery variants exist');
    for (const file of files) {
      const meta = await sharp('static/images/responsive/' + file).metadata();
      assert.strictEqual(meta.width * height, meta.height * width, file + ': exact original aspect ratio');
      assert(meta.width < width, file + ': never upscale a thumbnail');
      for (const template of homeTemplates) assert(fs.readFileSync(template, 'utf8').includes(file), template + ': responsive candidate is used');
    }
  }
  for (const name of ['healim-logo-white', 'logo']) {
    const original = await sharp('static/images/' + name + '.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const optimized = await sharp('static/images/responsive/' + name + '.webp').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.deepStrictEqual(optimized.info, original.info, name + ': retain the logo dimensions');
    for (let pixel = 0; pixel < original.data.length; pixel += 4) {
      assert.strictEqual(optimized.data[pixel + 3], original.data[pixel + 3], name + ': unchanged alpha');
      if (original.data[pixel + 3]) for (let channel = 0; channel < 3; channel++) assert.strictEqual(optimized.data[pixel + channel], original.data[pixel + channel], name + ': lossless visible pixels');
    }
    assert(fs.statSync('static/images/responsive/' + name + '.webp').size < fs.statSync('static/images/' + name + '.png').size, name + ': actual byte reduction');
  }
  const portrait = await sharp('static/images/doctor-son-profile.webp').metadata();
  const smallPortrait = await sharp('static/images/responsive/doctor-son-profile-341.webp').metadata();
  assert.strictEqual(smallPortrait.width * portrait.height, smallPortrait.height * portrait.width, 'Review-card photo preserves the original portrait ratio');
  assert(fs.statSync('static/images/responsive/doctor-son-profile-341.webp').size < fs.statSync('static/images/doctor-son-profile.webp').size, 'Review-card photo actually saves bytes');
  console.log('✅ Font delivery, responsive image ratios, and lossless logo pixels verified.');
})().catch(error => { console.error(error); process.exitCode = 1; });
