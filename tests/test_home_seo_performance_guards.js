const assert = require('assert');
const fs = require('fs');

const home = fs.readFileSync('content/_index.md', 'utf8');
const head = fs.readFileSync('layouts/partials/head_seo.html', 'utf8');
const map = fs.readFileSync('layouts/partials/naver_map.html', 'utf8');
const adminModal = fs.readFileSync('layouts/partials/admin_case_modal.html', 'utf8');

assert(home.includes('description: "분당 정자역 3번 출구 도보 2분, 해아림한의원 분당점. 한방신경정신과 진료를 중심으로 틱장애, ADHD, 공황장애, 불면증, 자율신경실조증을 진료합니다. 손지웅 대표원장 진료, 월·수 야간진료."'), 'Home description must match the approved Bundang Jeongja clinic description');
assert(!home.includes('근본 치료'), 'Stale 근본 치료 wording must not remain');

for (const template of ['layouts/home.html', 'layouts/index.html', 'layouts/_default/home.html', 'layouts/_default/index.html']) {
  const markup = fs.readFileSync(template, 'utf8');
  assert(markup.includes('<span class="hero-title-chunk hero-highlight">한방신경정신과 진료</span>'), `${template} must use the approved home H1 specialty wording`);
  assert(!markup.includes('<span class="hero-title-chunk hero-highlight">신경정신과 한방 진료</span>'), `${template} must not retain the previous H1 wording`);
}
const clinicSummary = fs.readFileSync('layouts/partials/clinic_visit_summary.html', 'utf8');
assert(clinicSummary.includes('{{ else if .IsHome }}\n      <p>{{ site.Params.name }}은 분당 정자역 3번 출구 도보 2분 거리에 위치한 한방신경정신과 진료 한의원입니다. 소아청소년과 성인의 틱장애, ADHD, 공황장애, 불안장애, 불면증, 자율신경실조증 등을 진료합니다. {{ $info.doctor }}이 뇌기능검사, 뇌인지검사, 정서검사와 한의학적 진찰을 바탕으로 개인별 진료 방향을 안내합니다.</p>'), 'Home clinic summary must match the approved regional and clinical introduction');

assert(
  head.includes('해아림한의원 분당점 | 분당 정자역 한방신경정신과 진료 · 틱장애·ADHD·불면증·공황장애·자율신경실조증'),
  'Home title must match the approved Bundang Jeongja clinic title'
);
assert(
  head.includes('static/images/healim_open_hand_hero.png') &&
  head.includes('<meta property="og:image"'),
  'A verified default Open Graph image must be emitted'
);
assert(
  head.includes('<meta property="twitter:image"'),
  'Twitter image metadata must follow the Open Graph fallback'
);

assert(
  map.includes('IntersectionObserver') && map.includes("rootMargin: '600px 0px'"),
  'Map SDK must be deferred until the map nears the viewport'
);
assert(
  map.includes('function showMapFallback()'),
  'Map must retain a deterministic fallback path'
);
assert(
  map.includes('iframe[data-src]') &&
  map.includes('data-src="https://www.openstreetmap.org/export/embed.html'),
  'OSM fallback must remain dormant until NAVER Maps fails'
);
assert(
  !/<iframe[\s\S]*?\ssrc="https:\/\/www\.openstreetmap\.org\//.test(map),
  'OSM iframe must not have an eager src attribute'
);
assert(
  !map.includes('<script \n      src="https://oapi.map.naver.com'),
  'NAVER Maps SDK must not be loaded eagerly by static markup'
);

assert(
  !/<h[1-6][^>]*id=["']preflight-card-title["']/.test(adminModal),
  'Hidden admin preview title must not introduce a heading before the public home H1'
);
assert(
  /<p[^>]*id=["']preflight-card-title["']/.test(adminModal),
  'Admin preview title must preserve its styling hook as non-heading text'
);

// Verify the compiled homepage as well as the source templates when Hugo output is supplied.
if (process.argv[2]) {
  const html = fs.readFileSync(require('path').join(process.argv[2], 'index.html'), 'utf8');
  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  assert.strictEqual(headings.length, 1, 'Compiled home must have exactly one H1');
  const headingText = headings[0][1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  assert.strictEqual(headingText, '몸과 뇌, 마음을 함께 살피는 한방신경정신과 진료', 'Compiled home H1 must use the approved wording');
  assert(html.includes('해아림한의원 분당점은 분당 정자역 3번 출구 도보 2분 거리에 위치한 한방신경정신과 진료 한의원입니다.'), 'Compiled home must contain the approved clinic introduction');
}

console.log('✅ Home SEO metadata and lazy map safeguards passed');
