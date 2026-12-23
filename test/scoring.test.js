'use strict';
const assert = require('node:assert');
const C = require('../scoring.js');

assert.strictEqual(C.QUESTIONS.length, 42, '42 questions');
assert.strictEqual(C.AXES.length, 6, '6 axes');
C.AXES.forEach(a => {
  assert.strictEqual(C.QUESTIONS.filter(q => q.axis === a.id).length, 7, a.id + ' has 7 questions');
});

// all neutral -> all zero, wanderer/bridge fallback deterministic
let s = C.scoreAnswers(new Array(42).fill(0));
Object.values(s).forEach(v => assert.strictEqual(v, 0));
assert.strictEqual(C.code(s).split('·').length, 6);

// all strongly agree: direction mix means no axis saturates blindly; range check
s = C.scoreAnswers(new Array(42).fill(2));
Object.values(s).forEach(v => assert.ok(v >= -100 && v <= 100));

// extreme constructed profile: answer toward positive pole everywhere
const pos = C.QUESTIONS.map(q => 2 * q.dir);
s = C.scoreAnswers(pos);
Object.values(s).forEach(v => assert.strictEqual(v, 100));
const neg = C.QUESTIONS.map(q => -2 * q.dir);
s = C.scoreAnswers(neg);
Object.values(s).forEach(v => assert.strictEqual(v, -100));

// traditions sorted, bounded, 8 lenses
const trads = C.traditionAffinities(C.scoreAnswers(pos));
assert.strictEqual(trads.length, 8);
trads.forEach(t => assert.ok(t.affinity >= 0 && t.affinity <= 100));
for (let i = 1; i < trads.length; i++) assert.ok(trads[i - 1].affinity >= trads[i].affinity);

// archetype + influence always present
const arch = C.archetype(C.scoreAnswers(pos));
assert.ok(arch.ko && arch.give && arch.receive && arch.strength && arch.blind);
const infl = C.influenceProfile(C.scoreAnswers(neg));
assert.ok(infl.give.length >= 1 && infl.receive.length >= 1);

// partial answers do not crash
s = C.scoreAnswers(new Array(42).fill(null));
Object.values(s).forEach(v => assert.strictEqual(v, 0));

console.log('All scoring tests passed.');
