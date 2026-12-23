# Philosophical Mind Compass

[한국어](README.md) | [English](README.en.md) | [简体中文](README.zh.md)

An MBTI-like but philosophically grounded static web test that maps **where you
think from, how you think, and what influence you give to and receive from
others**, across Eastern and Western philosophical problems.

## What it measures

42 Likert questions estimate your position on six axes:

| Axis | One pole | Other pole |
|---|---|---|
| Being ↔ Change | essence, structure | process, flow |
| Intuition ↔ Reason | experience, intuition | argument, verification |
| Self ↔ Relation | independence | relationships, roles |
| Freedom ↔ Order | spontaneity, openness | norms, ritual, institutions |
| Context ↔ Universal | situation, concreteness | principles, rights |
| Inner ↔ Practice | reflection, cultivation | action, contribution |

Results include a six-letter position code and archetype, a radar chart and
per-axis bars, affinity to eight philosophical lenses (Confucian, Daoist,
Buddhist, analytic, existential, pragmatist, Stoic, phenomenological), an
influence profile (giving / receiving), strengths and blind spots, and
copy-to-share.

Traditions are treated as **lenses for seeing the world**, not nationalities or
identities; every lens is computed the same way for every respondent to avoid
crude East/West stereotyping.

## Run

No build step. Open `index.html` or serve statically (e.g. GitHub Pages).

```bash
python3 -m http.server 8000
```

## Test

```bash
node test/scoring.test.js
```

## Methodology and limitations

- Self-reported answers are normalized per axis (-100..+100); lens affinity is
  a weighted sum of axis scores.
- **Not a clinical or psychological instrument, and not a validated
  personality test.** It is a tool for education and self-reflection.
- Tradition weights are simplified interpretations; do not fix the result as
  an identity.
- Answers never leave the browser.

## Structure

- `index.html`, `style.css`, `app.js` — UI
- `scoring.js` — questions, axes, lenses, archetypes, scoring (browser + Node)
- `test/scoring.test.js` — scoring tests

## License

Apache-2.0
