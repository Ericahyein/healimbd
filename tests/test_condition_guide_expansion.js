const assert = require('assert');
const fs = require('fs');
const path = require('path');
const output = path.resolve(process.argv[2] || path.join(__dirname, '..', 'public'));
const root = path.resolve(__dirname, '..');
const structure = JSON.parse(fs.readFileSync(path.join(root, 'data/condition_reference_structure.json'), 'utf8'));
const expectedCounts = {"panic": 14, "autonomic": 14, "insomnia": 12, "adhd": 12, "anxiety": 11, "hyperhidrosis": 13, "ibs": 13, "syncope": 14, "tic": 13};
const read = url => fs.readFileSync(path.join(output, url.replace(/^\//, ''), 'index.html'), 'utf8');
const attrs = tag => Object.fromEntries([...tag.matchAll(/([^\s=<>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m => [m[1], m[2] ?? m[3] ?? m[4]]));
const ids = text => [...text.matchAll(/<[a-z][^>]*\bid=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m => m[1] ?? m[2] ?? m[3]);
const plain = text => text.replace(/<[^>]*>/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
for (const [slug, expected] of Object.entries(structure)) {
  const text = read(`/conditions/${slug}/`);
  assert(text.includes('reference-condition-page'));
  assert(!text.includes('class=condition-toc') && !text.includes('class="condition-toc"'), `${slug}: old sidebar is replaced`);
  assert(!text.includes('condition-answer-box'), `${slug}: old answer box is replaced`);
  const sections = [...text.matchAll(/<section\b[^>]*>/g)].map(m=>({at:m.index,attrs:attrs(m[0])}));
  const main = sections.filter(s=>s.attrs['data-reference-section']);
  assert.strictEqual(main.length, expectedCounts[slug], `${slug}: reference main section count`);
  assert.deepStrictEqual(main.map(s=>s.attrs['data-reference-section']),expected.section_keys,`${slug}: exact reference main section order`);
  assert.deepStrictEqual(main.map(s=>plain(text.slice(s.at).match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)[1])),expected.section_titles,`${slug}: reference heading hierarchy`);
  const modules = sections.filter(s=>s.attrs['data-reference-module']);
  assert.deepStrictEqual(modules.map(s=>s.attrs['data-reference-module']),expected.module_order,`${slug}: insights, TV, books, FAQ, reviews, columns and visit follow reference order`);
  assert(text.includes('reference-doctor'));
  if (slug !== 'syncope') assert(text.includes('reference-checklist') && text.includes('reference-treatment'));
  else assert(text.includes('회전감') && text.includes('원인 평가'));
  assert.strictEqual(sections.filter(s=>s.attrs.id==='guide-resources').length,1);
  const anchors = [...text.matchAll(/<a\b[^>]*>/g)].map(m=>attrs(m[0]));
  assert.strictEqual(anchors.filter(a=>a.class==='reference-video').length,slug === 'tic' ? 6 : 3,`${slug}: configured video cards`);
  assert.strictEqual(anchors.filter(a=>a.class==='reference-book').length,2,`${slug}: two book cards`);
  const sectionIds = ids(text);
  assert.strictEqual(sectionIds.length,new Set(sectionIds).size,`${slug}: unique anchors`);
  for (const a of anchors) {
    if (a.href?.startsWith('#')) assert(sectionIds.includes(a.href.slice(1)),`${slug}: valid anchor ${a.href}`);
    else if (a.href?.startsWith('/')) {
      const [url, hash] = a.href.split('#');
      if (/^\/inquiry\/inq_[0-9A-Za-z_-]+\/$/.test(url)) {
        assert(fs.existsSync(path.join(root,'functions/inquiry/[id].js')));
        continue;
      }
      const target = read(url);
      if (hash) assert(ids(target).includes(hash));
    }
  }
  assert(anchors.some(a=>a.href==='https://www.youtube.com/@healimtv'));
  assert(anchors.some(a=>a.href==='/reviews/guide/'));
  assert(!/<iframe\b/.test(text) && !text.includes('images/reviews/'),`${slug}: no autoplay embed or protected review originals`);
  const clinicalIdentityText = text.replace(/<section\b[^>]*data-reference-module=(?:\"tv\"|tv)[^>]*>[\s\S]*?<\/section>/g, '');
  assert(!/김대억|16년 임상|박사 대표원장/.test(clinicalIdentityText),`${slug}: Daegu credentials are not reassigned to Bundang; official video titles retain their own authorship`);
  const graph = [...text.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/g)].filter(m=>attrs(m[1]).type==='application/ld+json').flatMap(m=>JSON.parse(m[2])['@graph']||[]);
  const faq = graph.find(n=>n['@type']==='FAQPage');
  const mainContent = text.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.strictEqual(faq.mainEntity.length,(mainContent.match(/<details\b/g)||[]).length-2,`${slug}: consolidated FAQ matches schema; preparation/sources are separate details, navigation disclosures are excluded`);
  for (const item of faq.mainEntity) assert(text.includes(item.name)&&text.includes(item.acceptedAnswer.text));
  const page = graph.find(n=>Array.isArray(n['@type'])&&n['@type'].includes('MedicalWebPage'));
  assert.strictEqual(page.reviewedBy['@id'], 'https://healimbd.com/#doctor-jiwoong-son');
  assert.strictEqual(page.lastReviewed, '2026-12-16', `${slug}: confirmed medical review date`);
  const doctor = graph.find(n=>n['@id']==='https://healimbd.com/#doctor-jiwoong-son');
  assert.strictEqual(doctor.url, 'https://healimbd.com/philosophy/#doctor-jiwoong-son');
  assert(anchors.some(a=>a.href==='/philosophy/#doctor-jiwoong-son'), `${slug}: visible reviewer profile link`);
  assert(text.includes('의학적 검토:') && text.includes('2026.12.16') && !text.includes('의학적 검토 예정'), `${slug}: review state and date match the schema`);
  assert.strictEqual((text.match(/<h1\b/g)||[]).length,1);
  const bottom = text.match(/<section\b[^>]*id=(?:"condition-bottom-cta"|condition-bottom-cta)[^>]*>([\s\S]*?)<\/section>/g) || [];
  assert.strictEqual(bottom.length,1,`${slug}: one shared bottom consultation banner`);
  assert(bottom[0].includes('증상과 경과는 사람마다 다릅니다.') && bottom[0].includes('현재 상태에 맞는 진료 방향을 상담해 보세요.'));
  const bottomLinks = [...bottom[0].matchAll(/<a\b[^>]*>/g)].map(m=>attrs(m[0]));
  assert(bottomLinks.some(a=>a.href==='tel:031-716-8575'));
  assert(bottomLinks.some(a=>a.href==='https://naver.me/xbARooIc'));
  assert(bottomLinks.some(a=>a.href==='https://pf.kakao.com/_NEUHT'));
  assert(text.indexOf(bottom[0]) > text.indexOf('id=visit-preparation'),`${slug}: banner follows all visit guidance`);

}
for (const url of ['/','/guide/']) {
  const overview = read(url);
  const cards = [...overview.matchAll(/<a\b[^>]*>/g)].map(m=>attrs(m[0])).filter(a=>a.class?.split(' ').includes('treatment-photo-card'));
  assert.strictEqual(cards.length,9,`${url}: all nine condition photo cards are discoverable`);
  assert.strictEqual(new Set(cards.map(c=>c.href)).size,9,`${url}: no repeated condition replaces a missing card`);
  for (const slug of Object.keys(structure)) assert(cards.some(c=>c.href===`/conditions/${slug}/`),`${url}: ${slug} is in the photo grid`);
  assert(!cards.some(c=>c.href==='/conditions/dizziness/'),`${url}: separate dizziness card is removed`);
  assert(overview.includes('>어지럼증</h3>'),`${url}: dizziness is the primary treatment label`);
  assert(!overview.includes('9대 주요 진료과목'),`${url}: outdated nine-condition heading is removed`);
  for (const card of cards) {
    const detail = read(card.href);
    const hero = detail.match(/<header\b[^>]*class=(?:"(?:condition-hero condition-photo-hero|page-hero-banner condition-editorial-hero)"|'condition-hero condition-photo-hero')[^>]*>([\s\S]*?)<\/header>/)?.[1];
    assert(hero, `${card.href}: photographic detail hero is rendered`);
    const photo = [...hero.matchAll(/<img\b[^>]*>/g)].map(m=>attrs(m[0]));
    assert.strictEqual(photo.length,1,`${card.href}: one hero photograph`);
    assert(card.style.includes(photo[0].src),`${card.href}: menu and detail reuse the same photograph`);
    assert.strictEqual(photo[0].fetchpriority,'high');
    assert(!hero.includes('reference-illustration'),`${card.href}: old decorative illustration is replaced`);
    for (const a of [...hero.matchAll(/<a\b[^>]*>/g)].map(m=>attrs(m[0]))) {
      if (a.href?.startsWith('#')) assert(ids(detail).includes(a.href.slice(1)),`${card.href}: hero anchor ${a.href} exists`);
    }
  }

}
assert(!fs.existsSync(path.join(output,'conditions/dizziness/index.html')), 'standalone dizziness page is removed');
assert(!read('/blog/gyeonggi-icheon-dizziness-chronic-dizziness/').includes('/conditions/dizziness/'));
assert(read('/conditions/syncope/').includes('어지럼증과 같은 뜻으로 사용하지 않습니다'), 'combined menu must distinguish other causes of dizziness');
console.log('✅ Nine reference-layout guides and nine menu cards: section counts/headings/order, resource modules, split FAQ/schema, clinical identity and links verified.');
