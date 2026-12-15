const { EDITORIAL_GUIDANCE } = require('./editorial_policy');
// Clinic facts are independent of general medical evidence and cannot be
// inferred from an institution's tests or treatments described in a source.
const BASIC_FIRST_VISIT_TESTS = '초진에는 뇌기능검사·뇌인지검사·정서검사, 총 3가지 검사를 시행합니다.';
const ADHD_TIC_FIRST_VISIT_TESTS = 'ADHD·틱장애 초진에는 충동성·주의력 검사를 추가하여 총 4가지 검사를 시행합니다.';
const FIRST_VISIT_EXAM = '검사 결과를 보면서 문진·설진·복진·진맥을 함께 진행합니다.';
const DIAGNOSTIC_LIMIT = '검사 하나만으로 질환이나 증상의 원인을 확정하지 않습니다.';
const isAdhdOrTic = diseaseId => ['adhd', 'tic'].includes(diseaseId);

function firstVisitGuidance(diseaseId) {
  return [
    BASIC_FIRST_VISIT_TESTS,
    ...(isAdhdOrTic(diseaseId) ? [ADHD_TIC_FIRST_VISIT_TESTS] : []),
    FIRST_VISIT_EXAM
  ].join(' ');
}

function selectEvidenceNotes(knowledge, topicAngle) {
  const id = typeof topicAngle === 'string' ? topicAngle : topicAngle?.id;
  return (knowledge?.evidenceNotes || []).filter(note =>
    note.sourceVerified === true && note.productionUsable === true &&
    (!Array.isArray(note.topicAngles) || note.topicAngles.includes(id))
  );
}

function prepareArticleKnowledge(knowledge, plan) {
  const id = plan.topicAngle?.id;
  const override = knowledge.topicOverrides?.[id] || {};
  return {
    ...knowledge,
    ...override,
    evaluationGuidance: `${firstVisitGuidance(plan.disease?.id || knowledge.diseaseId)} ${DIAGNOSTIC_LIMIT}`,
    evidenceNotes: selectEvidenceNotes(knowledge, id),
    // Topic overrides may narrow clinical guidance but never add unverified sources.
    specificRules: [...new Set([...(override.specificRules || knowledge.specificRules || [])
      .filter(rule => !/(PMID|DOI|Journal|논문|인용)/i.test(rule)),
      EDITORIAL_GUIDANCE,
      '본원 소개 섹션에서 위 검사 안내의 초진 문장을 그대로 사용하십시오. 모든 초진은 뇌기능검사·뇌인지검사·정서검사 총 3가지를 시행합니다. ADHD·틱장애는 충동성·주의력 검사를 하나의 추가 검사 항목으로 묶어 총 4가지를 시행하며 5가지 검사로 나누어 쓰지 마십시오. 기본 검사를 선택적으로 표현하거나 문진·설진·복진·진맥을 검사보다 먼저 한다고 쓰지 마십시오. 충동성·주의력 검사는 ADHD·틱장애 칼럼의 본원 초진 안내에만 포함합니다. 다른 질환 감별을 위한 추가 검사와 초진 검사를 구분합니다.',
      '현재 주제와 관계없는 질환이나 번아웃·어지럼증 설명을 분량을 위해 추가하지 마십시오. 공개 본문에 논문·기관 출처를 표시하지 마십시오.',
      '일반 의료정보의 검사·치료와 분당점에서 실제 제공하는 진료를 구분하십시오. HRV나 심박변이도 검사를 본원 검사로 안내하지 마십시오.',
      '뉴로피드백·밸런싱·IM은 틱장애와 ADHD에서 평가 후 선택적으로 활용하며, 다른 질환의 본원 치료로 안내하지 마십시오. 분당점은 인지행동치료(CBT/CBT-I)를 제공하지 않습니다. 분당점의 평가·진료·맞춤 관리 안내에는 일반적 치료 선택지로도 언급하지 마십시오. 정식 CBIT 제공 여부를 임의로 만들지 마십시오.',
      '실제 검수자가 확인되지 않은 글에 원장 직접 작성, 개별 의학적 검수 완료, 검토 완료 또는 환자 상담 경험·내원 빈도를 만들어 쓰지 마십시오.'
    ])]
  };
}

const CBT_MENTION = /인지[\s·-]*행동[\s·-]*(?:치료|요법)|\bCBT(?:[\s\-–‑]*I)?\b|cognitive[\s-]+behaviou?ral[\s-]+therapy/i;
const CLINIC_NAME = /해아림\s*한의원|분당점|본원|저희\s*한의원/;
const CLINIC_CARE = /진료|치료|상담|평가|관리/;

function hasClinicCbtMention(text) {
  const headings = [];
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^\s{0,3}(#{1,6})[ \t]+(.+)/);
    if (heading) {
      const [, marks, title] = heading;
      while (headings.length && headings.at(-1).level >= marks.length) headings.pop();
      headings.push({
        level: marks.length,
        clinicCare: (CLINIC_NAME.test(title) && CLINIC_CARE.test(title)) ||
          /상태\s*평가.*맞춤\s*관리/.test(title)
      });
    }
    if (headings.some(section => section.clinicCare) && CBT_MENTION.test(line)) return true;
  }
  return false;
}

function checkClinicFacts(text, diseaseId) {
  const errors = [];
  if (hasClinicCbtMention(String(text || ''))) {
    errors.push('Clinic facts violation: 분당점의 평가·진료·맞춤 관리 안내에서 인지행동치료(CBT/CBT-I)를 제외하십시오.');
  }
  const sentences = String(text || '').split(/[\n.!?。]+/);
  for (const sentence of sentences) {
    if (/(HRV|심박\s*변이도|자율신경\s*반응도)/i.test(sentence) &&
        !/(시행하지|제공하지|하지\s*않|검사하지)/.test(sentence)) {
      errors.push('Clinic facts violation: HRV/심박변이도/자율신경 반응도 검사를 분당점 검사로 생성할 수 없습니다.');
    }
    if (/(상담|진료)(을|를)?\s*(하다\s*보면|하던\s*중)|자주\s*(듣습니다|만납니다|내원|방문)|말씀(을|도)?\s*자주\s*듣/.test(sentence)) {
      errors.push('Clinic facts violation: 확인되지 않은 상담 경험이나 내원 빈도를 생성할 수 없습니다.');
    }
    if (/(뉴로\s*피드백|밸런싱|\bIM\b)/i.test(sentence)) {
      if (!['tic', 'adhd'].includes(diseaseId) && !/(적용하지|활용하지|시행하지|제공하지|않습니다)/.test(sentence)) {
        errors.push('Clinic facts violation: 뉴로피드백·밸런싱·IM은 틱장애와 ADHD에서만 선택적으로 안내합니다.');
      } else if (['tic', 'adhd'].includes(diseaseId) && !/(평가|선택|필요|상태에\s*따라)/.test(sentence)) {
        errors.push('Clinic facts violation: 훈련치료는 평가 후 선택적으로 활용하는 범위를 표시해야 합니다.');
      }
    }
  }
  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}

const BASIC_TEST = /뇌\s*(?:기능|인지)\s*검사|정서\s*(?:심리\s*)?검사/;
const EXTRA_TEST = /(?:충동성\s*[·,]\s*주의력\s*검사|(?:주의\s*(?:집중(?:력)?|력)|충동성)\s*(?:(?:[·,]|및|과|와)\s*(?:주의\s*(?:집중(?:력)?|력)|충동성)\s*)?(?:검사|평가))/;
const VISIT_SECTION = /^#{2}[ \t]+(?:\d+\.\s*)?해아림\s*한의원\s*분당점의\s*상태\s*평가[^\n]*\n([\s\S]*?)(?=^#{1,2}[ \t]|(?![\s\S]))/m;
const compact = text => text.replace(/[\s*_]/g, '');

function checkFirstVisitFacts(body, summary, diseaseId) {
  const errors = [];
  const clinic = String(body).match(VISIT_SECTION)?.[1] || '';
  if (!compact(clinic).includes(compact(firstVisitGuidance(diseaseId)))) {
    errors.push('Initial visit facts: 본원 평가 섹션에 승인된 초진 검사·진찰 문장을 그대로 넣으십시오.');
  }
  // Check contradictory statements even when the correct paragraph is present.
  // Scope shorthand about "all tests" and optional training to the clinic section.
  const clauses = text => String(text).split(/[.!?。\n]+/);
  const optionalTest = /필요\s*(?:에\s*따라|한\s*경우|시)|상태에\s*따라|선택적|(?:시행|진행)\s*(?:여부|하지\s*않)|검사\s*항목을\s*선택|일률적으로.{0,12}(?:않|아닙)|모든.{0,10}검사.{0,16}시행하지/;
  if ([...clauses(body), ...clauses(summary)].some(line =>
       (BASIC_TEST.test(line) || EXTRA_TEST.test(line)) && optionalTest.test(line)) ||
      /모든.{0,10}검사.{0,16}(?:일률적으로.{0,12})?시행하지|일률적으로\s*시행하지/.test(clinic)) {
    errors.push('Initial visit facts: 기본 초진 검사 및 ADHD·틱 추가 검사를 선택 검사로 안내하지 마십시오.');
  }
  if (!isAdhdOrTic(diseaseId) && [
    ...clauses(clinic), ...clauses(summary), ...clauses(body).filter(line => CLINIC_NAME.test(line))
  ].some(line => EXTRA_TEST.test(line))) {
    errors.push('Initial visit facts: 본원 충동성·주의력 검사는 ADHD·틱장애 칼럼에서만 안내하십시오.');
  }
  if (clauses(clinic).some(line =>
    /(?:총\s*)?(?:5|다섯)\s*(?:가지|개|종)/.test(line) && /검사/.test(line))) {
    errors.push('Initial visit facts: 충동성·주의력 검사는 하나의 추가 항목이며 ADHD·틱장애 초진 검사는 총 4가지입니다.');
  }
  return errors;
}

module.exports = { firstVisitGuidance, selectEvidenceNotes, prepareArticleKnowledge, checkClinicFacts, checkFirstVisitFacts };
