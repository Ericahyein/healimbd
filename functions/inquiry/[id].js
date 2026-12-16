import { getGoogleAccessToken } from '../_googleAuth.js';
import { listAllInquiryDocuments, inquiryUnavailableResponse } from '../_inquiryStore.js';

const CATEGORY_MAP = {
  tic: '틱장애·뚜렛',
  adhd: 'ADHD·집중력',
  panic: '공황장애',
  anxiety: '불안·공포',
  sleep: '수면·불면증',
  autonomic: '자율신경',
  hyperhidrosis: '다한증',
  ibs: '과민성대장',
  headache: '두통·어지럼',
  depression: '우울·강박',
  child: '소아 성장·야뇨',
  fatigue: '만성피로·번아웃',
  etc: '기타 질환'
};

const CONDITION_PATH_MAP = {
  '틱장애': '/conditions/tic/',
  'ADHD': '/conditions/adhd/',
  '공황장애': '/conditions/panic/',
  '불안장애': '/conditions/anxiety/',
  '불면증': '/conditions/insomnia/',
  '자율신경실조증': '/conditions/autonomic/',
  '다한증': '/conditions/hyperhidrosis/',
  '과민성대장증후군': '/conditions/ibs/',
  '미주신경성 실신': '/conditions/syncope/'
};

const REPRESENTATIVE_DISEASE_MAP = {
  tic: '틱장애',
  adhd: 'ADHD',
  panic: '공황장애',
  anxiety: '불안장애',
  sleep: '불면증',
  autonomic: '자율신경실조증',
  hyperhidrosis: '다한증',
  ibs: '과민성대장증후군',
  headache: '두통·어지럼증',
  depression: '우울·강박',
  syncope: '미주신경성 실신',
  child: '소아신경정신',
  fatigue: '만성피로',
  '틱장애·뚜렛': '틱장애',
  '틱장애': '틱장애',
  '뚜렛': '틱장애',
  'ADHD·집중력': 'ADHD',
  'ADHD': 'ADHD',
  '공황장애': '공황장애',
  '불안·공포': '불안장애',
  '불안장애': '불안장애',
  '수면·불면증': '불면증',
  '불면증': '불면증',
  '자율신경': '자율신경실조증',
  '자율신경실조증': '자율신경실조증',
  '과민성대장': '과민성대장증후군',
  '두통·어지럼': '두통·어지럼증',
  '우울·강박': '우울·강박',
  '우울·강박증': '우울·강박',
  '우울증': '우울증',
  '우울장애': '우울증',
  '강박증': '강박증',
  '강박장애': '강박증',
  '미주신경성 실신': '미주신경성 실신',
  '미주신경성실신': '미주신경성 실신',
  '소아 성장·야뇨': '소아신경정신',
  '만성피로·번아웃': '만성피로'
};

const DISEASE_MENTIONS = [
  [/틱장애|뚜렛/i, '틱장애'],
  [/\bADHD\b/i, 'ADHD'],
  [/공황장애/i, '공황장애'],
  [/불안장애|사회불안|사회공포|공포증/i, '불안장애'],
  [/불면증/i, '불면증'],
  [/자율신경실조증/i, '자율신경실조증'],
  [/다한증/i, '다한증'],
  [/과민성\s*대장(?:증후군)?/i, '과민성대장증후군'],
  [/미주신경성\s*실신/i, '미주신경성 실신'],
  [/우울증|우울장애/i, '우울증'],
  [/강박증|강박장애/i, '강박증']
];

function findNamedDisease(value, allowedNames) {
  const matches = DISEASE_MENTIONS.filter(([pattern, name]) =>
    (!allowedNames || allowedNames.includes(name)) && pattern.test(value)
  );
  return matches.length === 1 ? matches[0][1] : '';
}

function normalizeDiseaseMetadata(value) {
  const text = String(value || '').trim();
  const mapped = REPRESENTATIVE_DISEASE_MAP[text] || REPRESENTATIVE_DISEASE_MAP[text.toLowerCase()];
  return typeof mapped === 'string' ? mapped : findNamedDisease(text);
}

export function getRepresentativeDisease(category, disease, title = '') {
  const selected = normalizeDiseaseMetadata(disease) || normalizeDiseaseMetadata(category);
  // Old generated prefixes must not override the patient's actual question topic.
  const questionTitle = String(title || '').replace(/^(?:\[[^\]]+\]\s*)+/, '').trim();

  if (selected === '우울·강박') {
    return findNamedDisease(questionTitle, ['우울증', '강박증']) || selected;
  }
  if (selected === '두통·어지럼증') {
    // Dizziness alone is not evidence that the question concerns vasovagal syncope.
    return findNamedDisease(questionTitle, ['미주신경성 실신']) || selected;
  }
  // Respect a specific registered condition. Otherwise use only an explicit,
  // unambiguous condition name in the title, never infer one from symptoms.
  return selected || findNamedDisease(questionTitle);
}

export function buildSeoTitle(inquiry) {
  const rawTitle = (inquiry && inquiry.title) ? String(inquiry.title).trim() : '';
  if (!rawTitle) {
    return '온라인 상담 | 해아림한의원 분당점';
  }

  const region = (inquiry && inquiry.region) ? String(inquiry.region).trim() : '';
  const disease = getRepresentativeDisease(inquiry?.category, inquiry?.disease, inquiry?.title);

  // If both region and disease are missing, safe fallback to rawTitle
  if (!region && !disease) {
    return `${rawTitle} | 해아림한의원 분당점`;
  }

  // Prefix format: [지역 질환명 상담]
  let prefixCore = '';
  if (region && disease) {
    prefixCore = `${region} ${disease} 상담`;
  } else if (disease) {
    prefixCore = `${disease} 상담`;
  } else if (region) {
    prefixCore = `${region} 상담`;
  }

  const standardPrefix = `[${prefixCore}]`;

  // Prevent duplicate prefix or bracketed tags
  let cleanBody = rawTitle;
  if (cleanBody.startsWith(standardPrefix)) {
    cleanBody = cleanBody.slice(standardPrefix.length).trim();
  } else {
    cleanBody = cleanBody.replace(/^\[[^\]]+\]\s*/, '').trim();
  }

  if (prefixCore && cleanBody.startsWith(prefixCore)) {
    cleanBody = cleanBody.slice(prefixCore.length).trim();
  }

  if (!cleanBody) {
    cleanBody = rawTitle;
  }

  return `${standardPrefix} ${cleanBody} | 해아림한의원 분당점`;
}

function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function makeDescription(content, maxLen = 130) {
  if (!content) return '해아림한의원 분당점 1:1 온라인 상담 문의글입니다.';
  const clean = content.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return clean.slice(0, maxLen).trim() + '...';
}

function formatAuthorInfo(data) {
  if (data.nickname) return data.nickname;
  const parts = [];
  if (data.region) parts.push(data.region);
  if (data.ageText) parts.push(data.ageText);
  if (data.gender) {
    parts.push(data.gender === 'female' ? '여' : (data.gender === 'male' ? '남' : ''));
  }
  return parts.filter(Boolean).join(' · ') || '익명';
}

function formatDate(isoOrStr) {
  if (!isoOrStr) return '';
  try {
    const d = new Date(isoOrStr);
    if (!isNaN(d.getTime())) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}.${m}.${day}`;
    }
  } catch (e) {}
  return String(isoOrStr).replace(/T.*$/, '').replace(/-/g, '.');
}

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const rawId = params && params.id ? String(params.id).trim() : '';

  // 1. Strict ID Format Validation
  if (!rawId || !/^inq_[0-9A-Za-z_-]{1,64}$/.test(rawId)) {
    return renderNotFoundResponse('유효하지 않은 상담글 식별자입니다.');
  }

  const inquiryId = rawId;
  let inquiry = null;
  let relatedInquiries = [];

  // 2. Fetch live data purely from Firestore REST API (Sample baseline purged)
  const projectId = (env && env.FIREBASE_PROJECT_ID) || 'healimbd-b726f';
  try {
    const accessToken = await getGoogleAccessToken(env);
    const docUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/online_inquiries/${inquiryId}`;

    const resp = await fetch(docUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (resp.status === 404) {
      return renderNotFoundResponse('존재하지 않거나 삭제된 상담글입니다.');
    }

    if (!resp.ok) {
      const errText = await resp.text();
      console.error('[INQUIRY SSR FIRESTORE FETCH ERROR]', resp.status, errText);
      return inquiryUnavailableResponse();
    }

    const docData = await resp.json();
    const fields = docData.fields || {};

    let dateStr = '';
    if (fields.createdAt && fields.createdAt.timestampValue) {
      dateStr = formatDate(fields.createdAt.timestampValue);
    }

    let answerDateStr = '';
    if (fields.answeredAt && fields.answeredAt.timestampValue) {
      answerDateStr = formatDate(fields.answeredAt.timestampValue);
    } else if (dateStr) {
      answerDateStr = dateStr;
    }

    inquiry = {
      id: inquiryId,
      region: fields.region?.stringValue || '',
      ageText: fields.ageText?.stringValue || '',
      gender: fields.gender?.stringValue || '',
      nickname: fields.nickname?.stringValue || '',
      category: fields.category?.stringValue || 'etc',
      disease: fields.disease?.stringValue || '',
      title: fields.title?.stringValue || '',
      content: fields.content?.stringValue || '',
      status: fields.status?.stringValue || 'pending',
      answer: fields.answer?.stringValue || '',
      createdAt: fields.createdAt?.timestampValue || '',
      answeredAt: fields.answeredAt?.timestampValue || '',
      updatedAt: [fields.updatedAt?.timestampValue, fields.answeredAt?.timestampValue, fields.createdAt?.timestampValue, docData.updateTime].filter(Boolean).sort().pop() || '',
      date: dateStr,
      answerDate: answerDateStr
    };

    if (inquiry.status === 'answered' && inquiry.answer) {
      const currentDisease = getRepresentativeDisease(inquiry.category, inquiry.disease, inquiry.title);
      try {
        const documents = await listAllInquiryDocuments(projectId, accessToken);
        relatedInquiries = documents.map(document => {
            const relatedFields = document.fields || {};
            return {
              id: String(document.name || '').split('/').pop(),
              category: relatedFields.category?.stringValue || 'etc',
              disease: relatedFields.disease?.stringValue || '',
              title: relatedFields.title?.stringValue || '',
              status: relatedFields.status?.stringValue || 'pending',
              hasAnswer: Boolean(relatedFields.answer?.stringValue?.trim()),
              createdAt: relatedFields.createdAt?.timestampValue || document.createTime || ''
            };
          }).filter(item =>
            item.id !== inquiryId &&
            /^inq_[0-9A-Za-z_-]{1,64}$/.test(item.id) &&
            currentDisease &&
            getRepresentativeDisease(item.category, item.disease, item.title) === currentDisease &&
            item.status === 'answered' &&
            item.hasAnswer &&
            item.title
          ).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 3);
      } catch (relatedError) {
        console.warn('[RELATED INQUIRY FETCH NOTICE]', relatedError.message);
      }
    }
  } catch (err) {
    console.error('[INQUIRY SSR EXCEPTION]', err);
    return inquiryUnavailableResponse();
  }

  if (!inquiry || !inquiry.title) {
    return renderNotFoundResponse('존재하지 않거나 삭제된 상담글입니다.');
  }

  // Reuse the built inquiry shell so authentication, dialogs and script hashes
  // stay identical to the list page after every Hugo build.
  let shellHtml;
  let shellBody;
  try {
    const response = await env.ASSETS.fetch(new URL('/inquiry/', request.url));
    if (!response.ok) throw new Error('Inquiry shell unavailable');
    shellHtml = await response.text();
    shellBody = shellHtml.match(/<body\b[^>]*>([\s\S]*?)<main\b[^>]*>[\s\S]*?<\/main>([\s\S]*?)<\/body>/i);
    if (!shellBody || !/\bid=["']?auth-modal["'\s>]/.test(shellHtml) ||
        !/\bid=["']?inquiry-reply-editor-modal["'\s>]/.test(shellHtml) ||
        !/<script\b[^>]*src=["']?\/js\/main\.min\.[a-f0-9]+\.js["'\s>]/.test(shellHtml)) {
      throw new Error('Incomplete inquiry shell');
    }
  } catch (error) {
    console.error('[INQUIRY SHELL ERROR]', error.message);
    return inquiryUnavailableResponse();
  }
  const cssHref = shellHtml.match(/href=["']?(\/css\/style\.min\.[a-f0-9]+\.css)/i)?.[1] || '/css/style.css';
  const clientConfig = shellHtml.match(/<script\b[^>]*>\s*window\.HEALIM_CONFIG[\s\S]*?<\/script>/i)?.[0] || '';
  const detailData = JSON.stringify(inquiry).replace(/</g, '\\u003c');

  // 4. Build Sanitized Variables for HTML Injection
  const cleanTitle = escapeHtml(inquiry.title);
  const seoTitle = buildSeoTitle(inquiry);
  const cleanContent = escapeHtml(inquiry.content);
  const cleanCategory = escapeHtml(inquiry.category || 'etc');
  const representativeDisease = getRepresentativeDisease(inquiry.category, inquiry.disease, inquiry.title);
  const cleanDisease = escapeHtml(representativeDisease || inquiry.disease || CATEGORY_MAP[inquiry.category] || '기타 질환');
  const isAnswered = inquiry.status === 'answered' && Boolean(inquiry.answer.trim());
  const cleanStatusText = isAnswered ? '답변완료' : '답변대기';
  const cleanStatusClass = isAnswered ? 'answered' : 'pending';
  const cleanAuthor = escapeHtml(formatAuthorInfo(inquiry));
  const cleanDate = escapeHtml(inquiry.date || '');
  const cleanAnswer = escapeHtml(inquiry.answer || '');
  const cleanAnswerDate = escapeHtml(inquiry.answerDate || cleanDate);
  const cleanSnippet = escapeHtml(makeDescription(inquiry.content));
  const canonicalUrl = `https://healimbd.com/inquiry/${inquiryId}/`;
  const robotsMeta = isAnswered ? 'index,follow' : 'noindex,follow';
  const conditionPath = CONDITION_PATH_MAP[representativeDisease] || '';
  const guidancePath = conditionPath || '/guide/';
  const guidanceLabel = conditionPath
    ? `${cleanDisease} 증상·검사·치료 안내 자세히 보기 →`
    : '분당점 진료과목·예약 안내 자세히 보기 →';
  const conditionLinkHtml = `
            <p style="margin:20px 0 0;padding:16px 18px;background:#F0F9FF;border:1px solid #BAE6FD;border-radius:10px;">
              <a href="${guidancePath}" style="color:#0369A1;font-weight:700;text-decoration:none;">${guidanceLabel}</a>
            </p>`;
  const relatedLinksHtml = relatedInquiries.length ? `
            <section aria-labelledby="related-inquiries-title" style="margin-top:28px;padding:22px 24px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;">
              <h2 id="related-inquiries-title" style="font-size:1.05rem;font-weight:800;color:#0F172A;margin:0 0 14px;">같은 주제의 다른 상담</h2>
              <ul style="margin:0;padding-left:20px;display:grid;gap:10px;">
                ${relatedInquiries.map(item => `<li><a href="/inquiry/${escapeHtml(item.id)}/" style="color:#0369A1;font-weight:600;text-decoration:none;">${escapeHtml(item.title)}</a></li>`).join('')}
              </ul>
              <p style="margin:16px 0 0;"><a href="/blog/" style="color:#475569;font-size:.9rem;font-weight:600;">${cleanDisease} 관련 원장칼럼 함께 보기 →</a></p>
            </section>` : '';

  const structuredData = isAnswered ? JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['WebPage', 'MedicalWebPage'],
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: seoTitle,
        description: makeDescription(inquiry.content),
        inLanguage: 'ko-KR',
        datePublished: inquiry.createdAt || undefined,
        dateModified: inquiry.updatedAt || inquiry.answeredAt || inquiry.createdAt || undefined,
        isPartOf: {
          '@type': 'WebSite',
          '@id': 'https://healimbd.com/#website',
          url: 'https://healimbd.com/',
          name: '해아림한의원 분당점'
        },
        about: {
          '@type': 'MedicalCondition',
          name: representativeDisease || CATEGORY_MAP[inquiry.category] || '신경정신과 질환'
        },
        reviewedBy: {
          '@type': 'Person',
          '@id': 'https://healimbd.com/#doctor-jiwoong-son',
          name: '손지웅 대표원장',
          url: 'https://healimbd.com/philosophy/',
          jobTitle: '한의사',
          worksFor: {
            '@type': 'MedicalClinic',
            '@id': 'https://healimbd.com/#clinic',
            name: '해아림한의원 분당점',
            url: 'https://healimbd.com/'
          }
        },
        publisher: { '@id': 'https://healimbd.com/#clinic' }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: 'https://healimbd.com/' },
          { '@type': 'ListItem', position: 2, name: '온라인 상담', item: 'https://healimbd.com/inquiry/' },
          { '@type': 'ListItem', position: 3, name: inquiry.title, item: canonicalUrl }
        ]
      }
    ]
  }).replace(/</g, '\\u003c') : '';

  // 5. Complete Server-Side Rendered (SSR) HTML
  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(seoTitle)}</title>
  <meta name="robots" content="${robotsMeta}">
  <meta name="description" content="${cleanSnippet}">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">

  <!-- Open Graph -->
  <meta property="og:title" content="${escapeHtml(seoTitle)}">
  <meta property="og:description" content="${cleanSnippet}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="해아림한의원 분당점">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:image" content="https://healimbd.com/images/hero-blog.png">
  <meta name="twitter:card" content="summary_large_image">
  ${structuredData ? `<script type="application/ld+json">${structuredData}</script>` : ''}

  <!-- Fonts (Pretendard & Outfit) -->
  <link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://unpkg.com/@phosphor-icons/web@2.1.1"></script>

  <!-- Main Stylesheet -->
  <link rel="stylesheet" href="${cssHref}">
  ${clientConfig}
</head>
<body class="inquiry-page inquiry-page-body">
  ${shellBody[1]}
  <main id="main-content">
    <!-- Breadcrumb -->
    <div class="container" style="padding-top: 24px; padding-bottom: 8px;">
      <nav aria-label="Breadcrumb" style="font-size: 0.85rem; color: #64748B;">
        <a href="/" style="color: #64748B; text-decoration: none;">홈</a> &gt;
        <a href="/inquiry/" style="color: #64748B; text-decoration: none;">온라인 상담</a> &gt;
        <span style="color: #0369A1; font-weight: 600;">${cleanDisease}</span>
      </nav>
    </div>

    <!-- Inquiry Detail Section -->
    <section class="section" style="padding-top: 14px; padding-bottom: 60px;">
      <div class="container" style="max-width: 860px;">
        <div class="inquiry-detail-card" id="inquiry-detail-root" data-inquiry-id="${inquiryId}" style="box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05); border: 1px solid #E2E8F0; border-radius: 16px; background: #FFFFFF; padding: 28px 32px;">
          <!-- Header -->
          <div class="inquiry-detail-header" style="border-bottom: 1px solid #F1F5F9; padding-bottom: 20px; margin-bottom: 24px;">
            <div class="detail-top-row" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div class="detail-badge-row" style="display: flex; gap: 8px; align-items: center;">
                <span class="cat-badge ${cleanCategory}" style="font-size: 0.82rem; font-weight: 700; padding: 4px 10px; border-radius: 6px;">${cleanDisease}</span>
                <span id="standalone-inquiry-status" class="detail-status-tag ${cleanStatusClass}" style="font-size: 0.82rem; font-weight: 700; padding: 4px 10px; border-radius: 6px;">${cleanStatusText}</span>
              </div>
              <a href="/inquiry/" class="btn btn-outline-cases" style="padding: 6px 14px; font-size: 0.85rem; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;">
                <i class="ph-bold ph-list"></i> <span>목록 보기</span>
              </a>
            </div>
            <h1 class="detail-main-title" style="font-size: 1.5rem; font-weight: 800; color: #0F172A; line-height: 1.4; margin: 12px 0 14px;">${cleanTitle}</h1>
            <div class="detail-meta-info" style="display: flex; gap: 16px; font-size: 0.88rem; color: #64748B; flex-wrap: wrap;">
              <span><i class="ph-bold ph-user"></i> 작성자: <strong>${cleanAuthor}</strong></span>
              <span><i class="ph-bold ph-calendar"></i> 작성일: <strong>${cleanDate}</strong></span>
            </div>
          </div>

          <!-- Body -->
          <div class="inquiry-detail-body">
            <!-- 1. Patient Question Box -->
            <div class="inq-question-box">
              <div class="box-label"><i class="ph-bold ph-question"></i> 상담 문의 내용</div>
              <div class="question-content">${cleanContent}</div>
            </div>

            <!-- 2. Doctor Consultation Answer Box -->
            <div class="inq-doctor-answer-box" id="doctor-answer" style="margin-top: 24px;${isAnswered ? '' : 'display:none;'}">
              <div class="doctor-answer-header">
                <div class="doc-badge-group">
                  <span class="doc-badge">해아림 대표원장</span>
                  <span class="doc-name">손지웅 원장의 <strong>전문 1:1 상담 답변</strong></span>
                </div>
                <span class="answer-date" id="standalone-answer-date">답변일: ${cleanAnswerDate}</span>
              </div>
              <div class="doctor-answer-content" id="standalone-answer-content">${cleanAnswer}</div>
              <div class="doctor-answer-footer">
                <p class="answer-notice">※ 본 답변은 작성해 주신 내용을 바탕으로 한 일반적인 안내입니다. 초진에는 뇌기능검사·뇌인지검사·정서검사, 총 3가지 검사를 시행합니다. ADHD·틱장애 초진에는 충동성·주의력 검사를 추가하여 총 4가지 검사를 시행합니다. 검사 결과를 보면서 문진·설진·복진·진맥을 함께 진행합니다.</p>
              </div>
            </div>
            <div class="inq-unanswered-box" id="standalone-unanswered" style="margin-top: 24px;${isAnswered ? 'display:none;' : ''}">
              <div class="pending-icon"><i class="ph-bold ph-clock"></i></div>
              <h4>손지웅 대표원장이 상담 내용을 확인 중입니다.</h4>
              <p>빠른 시일 내에 성심성의껏 전문 답변을 등록해 드리겠습니다.</p>
            </div>
            <div class="inquiry-admin-controls admin-only-btn" id="standalone-inquiry-admin-controls" style="display:none;" data-nosnippet>
              <button type="button" class="btn btn-admin-reply" onclick="openDoctorReplyEditorModal()">
                <i class="ph-bold ph-chat-circle-dots"></i> <span id="standalone-reply-label">${isAnswered ? '원장님 답변 수정하기' : '원장님 답변 작성하기'}</span>
              </button>
            </div>
            ${conditionLinkHtml}
            ${relatedLinksHtml}
          </div>

          <!-- Footer Action Buttons -->
          <div class="inquiry-detail-footer" style="display: flex; justify-content: space-between; align-items: center; margin-top: 36px; padding-top: 20px; border-top: 1px solid #F1F5F9; flex-wrap: wrap; gap: 12px;">
            <a href="/inquiry/" class="btn btn-outline-cases" style="text-decoration: none; display: inline-flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: 8px; font-weight: 600;">
              <i class="ph-bold ph-arrow-left"></i> <span>온라인 상담 목록으로 돌아가기</span>
            </a>
            <a href="https://map.naver.com/p/entry/place/1272285133" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="text-decoration: none; display: inline-flex; align-items: center; gap: 6px; padding: 10px 20px; border-radius: 8px; font-weight: 700; background: #0369A1; color: white;">
              <i class="ph-bold ph-calendar-check"></i> <span>원장님 진료 예약하기</span>
            </a>
          </div>
        </div>

        <!-- Doctor Consultation CTA Banner -->
        <div class="case-cta-banner blog-cta-banner" style="margin-top: 36px;">
          <div class="cta-banner-text">
            <h3>유사한 증상으로 일상에 어려움을 겪고 계신가요?</h3>
            <p>손지웅 대표원장이 직접 1:1로 원인을 분석하고 맞춤 치료 계획을 설계해 드립니다.</p>
          </div>
          <div class="cta-banner-buttons">
            <a href="/inquiry/" class="btn btn-inquiry-header" style="text-decoration: none; display: inline-flex; align-items: center; gap: 6px;">
              <i class="ph-bold ph-chat-teardrop-dots"></i> 상담글 남기기
            </a>
            <a href="https://map.naver.com/p/entry/place/1272285133" target="_blank" rel="noopener noreferrer" class="btn btn-hero-naver-dark" style="text-decoration: none;">
              <span class="n-box">N</span> 네이버 실시간 예약
            </a>
          </div>
        </div>

      </div>
    </section>
  </main>

  <script type="application/json" id="inquiry-detail-data">${detailData}</script>
  ${shellBody[2]}
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=60, s-maxage=300',
      'X-Robots-Tag': robotsMeta.replace(',', ', '),
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

export async function onRequestHead(context) {
  const response = await onRequestGet(context);
  return new Response(null, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

function renderNotFoundResponse(message) {
  const cleanMsg = escapeHtml(message);
  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>상담글을 찾을 수 없습니다 | 해아림한의원 분당점</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
  <link rel="stylesheet" href="/css/style.css">
</head>
<body class="inquiry-page-body">
  <main id="main-content" style="display:flex;align-items:center;justify-content:center;min-height:75vh;padding:24px;">
    <div style="max-width:540px;width:100%;text-align:center;background:#fff;border:1px solid #E2E8F0;border-radius:16px;padding:40px 24px;box-shadow:0 8px 24px rgba(0,0,0,0.06);">
      <div style="font-size:3rem;margin-bottom:12px;color:#0284C7;">📋</div>
      <h1 style="font-size:1.4rem;font-weight:800;color:#0F172A;margin-bottom:12px;">온라인 상담글을 찾을 수 없습니다</h1>
      <p style="font-size:0.95rem;color:#64748B;line-height:1.6;margin-bottom:24px;">${cleanMsg}<br>삭제되었거나 주소가 올바르지 않습니다.</p>
      <a href="/inquiry/" style="display:inline-block;background:#0369A1;color:#fff;font-weight:700;padding:10px 22px;border-radius:8px;text-decoration:none;">온라인 상담 목록으로 이동</a>
    </div>
  </main>
</body>
</html>`;

  return new Response(html, {
    status: 404,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}

