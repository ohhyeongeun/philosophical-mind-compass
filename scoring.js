// Philosophical Mind Compass — scoring core (browser + Node, no dependencies)
(function (global) {
  'use strict';

  // Each axis: negative pole <-> positive pole. Score range -100..100.
  var AXES = [
    { id: 'being', ko: '존재 ↔ 변화', neg: '존재·본질', pos: '변화·과정',
      negDesc: '변하지 않는 본질과 구조를 먼저 찾습니다.', posDesc: '모든 것은 흐르고 관계 속에서 드러난다고 봅니다.' },
    { id: 'reason', ko: '직관 ↔ 이성', neg: '직관·체험', pos: '이성·논증',
      negDesc: '몸과 체험, 말로 다 못 하는 앎을 신뢰합니다.', posDesc: '명확한 정의와 근거, 반례 검증을 신뢰합니다.' },
    { id: 'self', ko: '자아 ↔ 관계', neg: '자아·독립', pos: '관계·연결',
      negDesc: '스스로 서는 주체와 내적 일관성을 중시합니다.', posDesc: '나는 관계와 역할, 서로 기대는 그물 속에서 형성됩니다.' },
    { id: 'order', ko: '자유 ↔ 질서', neg: '자유·자발성', pos: '질서·규범',
      negDesc: '정해진 틀보다 자발성과 열림을 중시합니다.', posDesc: '공동체를 지탱하는 규범과 예, 제도를 중시합니다.' },
    { id: 'universal', ko: '맥락 ↔ 보편', neg: '맥락·상황', pos: '보편·원리',
      negDesc: '옳음은 상황과 역사, 구체적 삶 속에서 판단됩니다.', posDesc: '어디서나 통하는 원리와 권리를 찾습니다.' },
    { id: 'practice', ko: '내면 ↔ 실천', neg: '내면·성찰', pos: '실천·행동',
      negDesc: '먼저 마음을 닦고 깨닫는 일이 앞섭니다.', posDesc: '생각은 삶과 사회를 바꾸는 행동으로 완성됩니다.' }
  ];

  // dir: +1 means agreement moves toward positive pole, -1 toward negative.
  var Q = [
    // being
    ['being', 1, '나는 “이것은 원래 무엇인가”보다 “이것은 어떻게 변해 왔는가”를 먼저 묻는 편이다.'],
    ['being', -1, '겉모습이 바뀌어도 변하지 않는 본질이 있다고 믿는다.'],
    ['being', 1, '나 자신도 고정된 성격이라기보다 계속 만들어지는 과정에 가깝다.'],
    ['being', -1, '좋은 설명은 대상의 핵심 구조를 한 번에 드러내는 설명이다.'],
    ['being', 1, '강물에 두 번 발을 담글 수 없듯, 같은 상황은 반복되지 않는다.'],
    ['being', -1, '혼란스러울수록 근본 원리와 정의로 돌아가야 한다.'],
    ['being', 1, '실패는 정체성의 증거가 아니라 다음 변화를 위한 재료다.'],
    // reason
    ['reason', 1, '주장은 근거와 반례를 견딜 때 비로소 믿을 만해진다.'],
    ['reason', -1, '말로 설명할 수 없어도 몸이 먼저 아는 앎이 있다.'],
    ['reason', 1, '감정이 강할수록 한 걸음 물러나 논리적으로 따져 봐야 한다.'],
    ['reason', -1, '좋은 결정은 종종 분석이 끝나기 전에 직감으로 온다.'],
    ['reason', 1, '개념을 정확히 정의하지 않으면 대화는 쉽게 어긋난다.'],
    ['reason', -1, '시와 비유는 논증보다 진실에 더 가까이 닿을 때가 있다.'],
    ['reason', 1, '내 믿음이 틀렸음을 보여 주는 증거를 적극적으로 찾으려 한다.'],
    // self
    ['self', 1, '나는 가족·친구·공동체와의 관계 속에서 나를 이해한다.'],
    ['self', -1, '남의 기대와 분리된, 나만의 기준이 분명히 있다.'],
    ['self', 1, '한 사람의 선택은 언제나 다른 사람들에게 파문을 남긴다.'],
    ['self', -1, '혼자 있는 시간에 비로소 진짜 나를 만난다.'],
    ['self', 1, '역할과 책임을 다하는 것이 곧 나다움의 표현이다.'],
    ['self', -1, '관계가 나를 규정하기 시작하면 거리를 두고 싶어진다.'],
    ['self', 1, '고통은 개인의 문제인 동시에 함께 짊어져야 할 문제다.'],
    // order
    ['order', 1, '예의와 규범은 사람을 억압하기보다 함께 살게 해 준다.'],
    ['order', -1, '규칙이 삶을 막으면 규칙 쪽을 의심해야 한다.'],
    ['order', 1, '자유는 질서와 책임 안에서 비로소 단단해진다.'],
    ['order', -1, '계획 없이 흘러가는 대로 둘 때 더 좋은 일이 생긴다.'],
    ['order', 1, '공동체에는 모두가 지켜야 할 최소한의 도리가 있다.'],
    ['order', -1, '권위 있는 답보다 각자가 스스로 찾는 답이 낫다.'],
    ['order', 1, '전통에는 오랜 시간 검증된 지혜가 담겨 있다.'],
    // universal
    ['universal', 1, '문화가 달라도 지켜야 할 보편적인 인권과 정의가 있다.'],
    ['universal', -1, '옳고 그름은 시대와 맥락을 떠나 판단할 수 없다.'],
    ['universal', 1, '좋은 원리는 낯선 상황에도 그대로 적용될 수 있어야 한다.'],
    ['universal', -1, '추상적인 원칙보다 눈앞의 구체적인 사람이 먼저다.'],
    ['universal', 1, '진리는 누구에게나 같은 모습으로 드러나야 한다.'],
    ['universal', -1, '같은 행동도 관계와 상황에 따라 전혀 다른 의미를 갖는다.'],
    ['universal', 1, '개인적인 사정보다 공정한 기준을 일관되게 적용하는 것이 중요하다.'],
    // practice
    ['practice', 1, '깨달음은 행동으로 옮겨질 때 비로소 완성된다.'],
    ['practice', -1, '세상을 바꾸기 전에 먼저 내 마음을 다스려야 한다.'],
    ['practice', 1, '부당함을 보면 말하는 데서 그치지 않고 움직여야 한다.'],
    ['practice', -1, '조용한 성찰과 명상이 내 삶의 중심에 있다.'],
    ['practice', 1, '지식은 쓸모와 결과를 통해 검증된다.'],
    ['practice', -1, '아무것도 하지 않는 시간에도 깊은 배움이 있다.'],
    ['practice', 1, '좋은 삶은 공동체에 실제로 기여하는 삶이다.']
  ];

  var QUESTIONS = Q.map(function (q, i) { return { id: i, axis: q[0], dir: q[1], text: q[2] }; });

  // Tradition affinity: weights over axes (score -100..100). Affinity 0..100.
  // Traditions are lenses, not nationalities; weights are illustrative.
  var TRADITIONS = [
    { id: 'confucian', ko: '유교적 렌즈', en: 'Confucian lens', w: { self: .8, order: .9, practice: .6, universal: .2, reason: .1, being: -.1 },
      desc: '관계 속의 역할, 예와 책임, 배움을 삶으로 옮기는 태도' },
    { id: 'daoist', ko: '도교적 렌즈', en: 'Daoist lens', w: { being: .9, order: -1, reason: -.6, universal: -.5, practice: -.3, self: .1 },
      desc: '흐름에 맡김, 무위, 억지로 규정하지 않는 지혜' },
    { id: 'buddhist', ko: '불교적 렌즈', en: 'Buddhist lens', w: { being: .8, self: .5, practice: -.5, reason: -.2, universal: -.1, order: -.2 },
      desc: '무상과 연기, 집착을 내려놓는 성찰, 자비' },
    { id: 'analytic', ko: '서양 분석철학적 렌즈', en: 'Analytic lens', w: { reason: 1, universal: .7, being: -.4, self: -.3, order: .1, practice: .1 },
      desc: '명확한 개념, 논증, 반례를 통한 검증' },
    { id: 'existential', ko: '실존주의적 렌즈', en: 'Existential lens', w: { self: -.9, order: -.7, being: .4, reason: -.3, universal: -.6, practice: .5 },
      desc: '스스로 선택해 자신을 만드는 자유와 책임' },
    { id: 'pragmatist', ko: '실용주의적 렌즈', en: 'Pragmatist lens', w: { practice: 1, being: .5, universal: -.6, reason: .3, self: .3, order: -.1 },
      desc: '생각의 가치는 삶에서 만들어 내는 결과로 판단' },
    { id: 'stoic', ko: '스토아적 렌즈', en: 'Stoic lens', w: { practice: -.4, reason: .6, order: .5, universal: .6, self: -.2, being: -.2 },
      desc: '통제할 수 있는 것에 집중하는 내적 평정과 덕' },
    { id: 'phenomenology', ko: '현상학적 렌즈', en: 'Phenomenological lens', w: { reason: -.7, universal: -.5, being: .3, self: .2, practice: -.4, order: -.3 },
      desc: '체험 그 자체로 돌아가 현상이 드러나는 방식을 봄' }
  ];

  var ARCHETYPES = [
    { id: 'bridge', ko: '다리를 놓는 사유자', cond: function (s) { return s.self > 15 && s.universal > 0; },
      desc: '관계와 보편 원리를 함께 붙들고, 서로 다른 세계를 잇는 언어를 찾습니다.',
      give: '갈등 상황에서 공통의 기준과 서로의 입장을 번역해 주는 영향',
      receive: '다양한 관점과 비판을 흡수하며 자기 기준을 다듬는 영향',
      strength: '공정함과 연결을 동시에 설계하는 힘', blind: '모두를 잇려다 자기 입장을 흐릴 수 있음' },
    { id: 'river', ko: '강물을 읽는 사유자', cond: function (s) { return s.being > 25 && s.order < 0; },
      desc: '고정된 답보다 흐름과 변화를 읽고, 억지로 붙잡지 않습니다.',
      give: '경직된 분위기를 풀고 변화의 가능성을 열어 주는 영향',
      receive: '자연·시간·타인의 리듬에서 배우는 영향',
      strength: '유연함과 적응, 집착을 내려놓는 힘', blind: '결정과 마무리를 미루거나 책임이 흐려질 수 있음' },
    { id: 'lamp', ko: '등불을 드는 사유자', cond: function (s) { return s.reason > 25 && s.universal > 15; },
      desc: '개념을 밝히고 근거를 따져, 누구나 검증할 수 있는 앎을 추구합니다.',
      give: '혼란한 논의를 정리하고 오류를 짚어 주는 영향',
      receive: '반례와 비판을 통해 생각을 단단하게 만드는 영향',
      strength: '명료함과 정직한 검증', blind: '말로 닿지 않는 체험과 감정을 과소평가할 수 있음' },
    { id: 'root', ko: '뿌리를 가꾸는 사유자', cond: function (s) { return s.order > 25 && s.self > 15; },
      desc: '공동체의 도리와 전통, 역할 속 책임을 삶의 중심에 둡니다.',
      give: '안정감과 신뢰, 이어져 내려오는 지혜를 전하는 영향',
      receive: '선배·전통·공동체의 기대 속에서 성장하는 영향',
      strength: '책임감과 지속성', blind: '변화가 필요한 순간에도 관습을 붙들 수 있음' },
    { id: 'flame', ko: '불꽃을 선택하는 사유자', cond: function (s) { return s.self < -25 && s.order < -10; },
      desc: '주어진 정체성을 거부하고 스스로 선택해 자신을 만듭니다.',
      give: '타인에게도 자기 삶을 선택할 용기를 자극하는 영향',
      receive: '기존 질서와의 마찰 속에서 자기 방향을 확인하는 영향',
      strength: '자유와 진정성', blind: '관계와 제도가 주는 지지를 스스로 끊을 수 있음' },
    { id: 'hand', ko: '손으로 생각하는 사유자', cond: function (s) { return s.practice > 30; },
      desc: '생각은 행동과 결과 속에서 검증된다고 믿습니다.',
      give: '문제를 실제 변화로 바꾸는 실행의 영향',
      receive: '현장의 피드백과 실패에서 빠르게 배우는 영향',
      strength: '실행력과 현실 감각', blind: '깊은 성찰 없이 서두르거나 수단이 목적을 앞설 수 있음' },
    { id: 'mirror', ko: '거울을 닦는 사유자', cond: function (s) { return s.practice < -25; },
      desc: '내면을 비추고 마음을 닦는 일이 모든 앎의 출발점입니다.',
      give: '차분함과 자기 성찰의 분위기를 전염시키는 영향',
      receive: '고요와 고통, 타인의 내면을 통해 깊어지는 영향',
      strength: '자기 인식과 평정', blind: '행동으로 옮기지 못해 영향이 안에 머물 수 있음' },
    { id: 'wanderer', ko: '경계를 걷는 사유자', cond: function () { return true; },
      desc: '어느 한쪽에 머물지 않고 축 사이를 오가며 균형을 찾습니다.',
      give: '양쪽의 언어를 오가며 새로운 조합을 만드는 영향',
      receive: '동서양·이론과 삶 등 이질적인 세계에서 배우는 영향',
      strength: '균형과 번역, 열린 태도', blind: '입장이 분명하지 않다는 인상을 줄 수 있음' }
  ];

  function scoreAnswers(answers) {
    // answers: array aligned with QUESTIONS, values -2..2 or null
    var sums = {}, counts = {};
    AXES.forEach(function (a) { sums[a.id] = 0; counts[a.id] = 0; });
    QUESTIONS.forEach(function (q, i) {
      var v = answers[i];
      if (v === null || v === undefined) return;
      sums[q.axis] += v * q.dir;
      counts[q.axis] += 1;
    });
    var scores = {};
    AXES.forEach(function (a) {
      var max = counts[a.id] * 2;
      scores[a.id] = max === 0 ? 0 : Math.round((sums[a.id] / max) * 100);
    });
    return scores;
  }

  function traditionAffinities(scores) {
    return TRADITIONS.map(function (t) {
      var num = 0, den = 0;
      Object.keys(t.w).forEach(function (k) { num += t.w[k] * scores[k]; den += Math.abs(t.w[k]); });
      var aff = Math.round(50 + (den === 0 ? 0 : (num / den) / 2));
      return { id: t.id, ko: t.ko, en: t.en, desc: t.desc, affinity: Math.max(0, Math.min(100, aff)) };
    }).sort(function (a, b) { return b.affinity - a.affinity; });
  }

  function archetype(scores) {
    for (var i = 0; i < ARCHETYPES.length; i++) {
      if (ARCHETYPES[i].cond(scores)) return ARCHETYPES[i];
    }
    return ARCHETYPES[ARCHETYPES.length - 1];
  }

  function influenceProfile(scores) {
    // Derived, illustrative: how one tends to affect / be affected.
    var give = [], receive = [];
    if (scores.reason > 15) give.push('논리와 근거로 논의를 정리하는 영향');
    if (scores.reason < -15) give.push('직감과 이야기로 분위기를 바꾸는 영향');
    if (scores.self > 15) give.push('관계를 잇고 공동체를 돌보는 영향');
    if (scores.self < -15) give.push('독립적인 기준을 보여 주는 영향');
    if (scores.practice > 15) give.push('행동으로 본보기를 만드는 영향');
    if (scores.practice < -15) give.push('성찰과 차분함을 전하는 영향');
    if (scores.order > 15) give.push('규범과 안정감을 세우는 영향');
    if (scores.order < -15) give.push('틀을 깨고 자유를 여는 영향');
    if (scores.being > 15) receive.push('변화와 새로운 경험에 열려 배우는 영향');
    if (scores.being < -15) receive.push('원리와 전통의 깊이에서 배우는 영향');
    if (scores.universal > 15) receive.push('보편적 비판과 낯선 관점을 받아들이는 영향');
    if (scores.universal < -15) receive.push('구체적인 사람과 맥락에서 배우는 영향');
    if (scores.self > 15) receive.push('타인의 기대와 관계 속에서 형성되는 영향');
    if (scores.self < -15) receive.push('혼자만의 사유 속에서 방향을 잡는 영향');
    if (!give.length) give.push('균형 잡힌 태도로 주변에 안정감을 주는 영향');
    if (!receive.length) receive.push('여러 방향의 자극을 고르게 받아들이는 영향');
    return { give: give.slice(0, 3), receive: receive.slice(0, 3) };
  }

  function code(scores) {
    // 6-letter position code, e.g. 변화-직관-관계-자유-맥락-실천 initials
    var letters = {
      being: ['존', '변'], reason: ['직', '이'], self: ['자', '관'],
      order: ['자', '질'], universal: ['맥', '보'], practice: ['내', '실']
    };
    // disambiguate duplicate 자: self neg = 독, order neg = 자(자유)
    letters.self = ['독', '관'];
    return AXES.map(function (a) { return letters[a.id][scores[a.id] >= 0 ? 1 : 0]; }).join('·');
  }

  var api = { AXES: AXES, QUESTIONS: QUESTIONS, TRADITIONS: TRADITIONS,
    scoreAnswers: scoreAnswers, traditionAffinities: traditionAffinities,
    archetype: archetype, influenceProfile: influenceProfile, code: code };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PhilosophyCompass = api;
})(typeof window !== 'undefined' ? window : globalThis);
