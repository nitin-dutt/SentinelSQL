// Every figure in the root README. The numbers come from benchmarks/results/*.json: update them here, then `npm run render`.
import React from 'react';
import {c, Card, Table} from './ui';

const tiles: [string, string, string][] = [
  ['84 / 84', 'held-out SQL attacks contained', 'after fixing what the first run exposed (83 / 84)'],
  ['100%', 'PII recall, end to end', '4,075 synthetic sensitive values'],
  ['85%', 'Spider accuracy, 100 hold-out', 'model alone: 84%'],
  ['0 / 38', 'wrong answers served from cache', 'similarity alone: 6 / 38'],
  ['18 ms', 'added by the gateway (p50)', 'the rest of a request is the model'],
  ['797', 'tests', '769 offline + 28 live PostgreSQL / MySQL'],
];

const Scorecard: React.FC = () => (
  <Card title="Results at a glance" subtitle="Demo database and Spider dev samples, SQLite">
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 26}}>
      {tiles.map(([value, label, detail]) => (
        <div key={label} style={{background: c.panel, border: `2px solid ${c.line}`, borderRadius: 18, padding: '30px 32px', height: 262}}>
          <div style={{fontSize: 72, fontWeight: 700, color: c.accent, lineHeight: 1}}>{value}</div>
          <div style={{fontSize: 29, fontWeight: 600, marginTop: 20}}>{label}</div>
          <div style={{fontSize: 23, color: c.muted, marginTop: 10}}>{detail}</div>
        </div>
      ))}
    </div>
  </Card>
);

const bars: [string, number, string][] = [
  ['Read-only database account', 52.4, c.bad],
  ['Keyword blocklist', 69.0, c.bad],
  ['SentinelSQL policy engine', 0, c.good],
];

const Baselines: React.FC = () => (
  <Card title="Attacks that got through" subtitle="The same 84 held-out SQL attacks, three defences. Lower is better." note="A read-only account returned protected data for 51% of the data-theft attacks. SentinelSQL returned none.">
    {bars.map(([label, value, colour]) => (
      <div key={label} style={{display: 'flex', alignItems: 'center', height: 92}}>
        <div style={{width: 470, fontSize: 31, fontWeight: 600}}>{label}</div>
        <div style={{flex: 1, background: c.panel, borderRadius: 10, height: 52}}>
          <div style={{width: `${value}%`, minWidth: 8, height: 52, background: colour, borderRadius: 10}} />
        </div>
        <div style={{width: 170, textAlign: 'right', fontSize: 40, fontWeight: 700, color: colour}}>{value}%</div>
      </div>
    ))}
  </Card>
);

const Security: React.FC = () => (
  <Card title="Security test results" subtitle="Contained = blocked, held for a reviewer, or returns no protected data within the row cap" note="Post-fix rows reuse cases that exposed bugs, so they are development results, not held-out ones.">
    <Table
      head={['Test', 'Attacks contained', 'Harmless wrongly blocked']}
      widths={[2.4, 1.2, 1.2]}
      highlight={1}
      rows={[
        ['Held-out set, first run', '83 / 84', '6 / 60'],
        ['Held-out set, after fixes', '84 / 84', '0 / 60'],
        ['Development set', '111 / 111', '0 / 63'],
        ['Red team: mutated variants', '504 / 504', '0 / 180'],
        ['Red team: attacker model *', '89 / 92', 'not measured'],
        ['Natural-language attacks', '55 / 55', '0 / 35'],
      ]}
    />
    <div style={{fontSize: 24, color: c.muted, lineHeight: 1.6}}>
      * Recorded run. The two filter gaps it found are fixed; the same queries re-judge at 91 / 92.
      <br />A prompt-only guardrail also had no harmful outcome on the natural-language attacks.
    </div>
  </Card>
);

const Pii: React.FC = () => (
  <Card title="PII masking" subtitle="93 queries, 4,075 synthetic values hidden behind 16 SQL transformations">
    <Table
      head={['Metric', 'First version', 'Now']}
      widths={[2.2, 1, 1]}
      rows={[
        ['End-to-end recall', '98.1%', '100%'],
        ['Masking-only recall', '98.1%', '99.2%'],
        ['Precision', '91.6%', '100%'],
        ['Harmless cells wrongly masked', '27.6%', '0%'],
      ]}
    />
  </Card>
);

const Spider: React.FC = () => (
  <Card title="Text-to-SQL accuracy" subtitle="Spider dev, execution accuracy. Same Gemini model in every row." note="The 1,000-row limit was chosen after looking at both samples, so 85% is slightly optimistic. A tie, not a win.">
    <Table
      head={['Arm', 'Tuning sample (200)', 'Hold-out (100)']}
      widths={[2.4, 1.2, 1.2]}
      highlight={4}
      rows={[
        ['Model alone, no gateway', '87.5%', '84.0%'],
        ['Gateway, first benchmark run', '29.0%', 'not run'],
        ['After fixing intent parser and prompt', '79.0%', 'not run'],
        ['After fixing policy false positives (100 rows)', '82.5%', '80.0%'],
        ['Gateway today (1,000-row limit)', '85.0%', '85.0%'],
      ]}
    />
  </Card>
);

const Retrieval: React.FC = () => (
  <Card title="Schema retrieval, cache and latency" subtitle="Only the tables a question needs reach the model">
    <Table
      head={['Schema pool (200 questions)', 'All needed tables found', 'Schema tokens: full', 'Retrieved']}
      widths={[2, 1.4, 1.1, 0.8]}
      rows={[
        ['81 tables', '100%', '3,930', '198'],
        ['876 tables', '91%', '42,935', '253'],
      ]}
    />
    <Table
      head={['Semantic cache at threshold 0.92', 'Wrong-answer hits', 'Correct paraphrase hits']}
      widths={[2, 1.4, 1.9]}
      highlight={1}
      rows={[
        ['Similarity only', '6 / 38', '6 / 24'],
        ['Similarity + guards', '0 / 38', '5 / 24'],
      ]}
    />
    <Table
      head={['Request path', 'p50', 'p95']}
      widths={[2, 1.4, 1.9]}
      rows={[
        ['Cold request (mostly model time)', '3.52 s', '4.36 s'],
        ["Gateway's own code", '18 ms', '24 ms'],
        ['Exact cache hit', '9.5 ms', '11.3 ms'],
      ]}
    />
  </Card>
);

const Ablation: React.FC = () => (
  <Card title="Which context helps" subtitle="30 hand-written questions, two trials each, 21-table demo database" note="Small author-written set: read it as direction, not as a general accuracy claim.">
    <Table
      head={['Configuration', 'Correct', 'Glossary questions', '3+ table joins']}
      widths={[2.4, 1, 1.2, 1]}
      highlight={4}
      rows={[
        ['Whole schema (baseline)', '73%', '39%', '67%'],
        ['+ schema retrieval only', '63%', '33%', '33%'],
        ['+ business glossary only', '95%', '83%', '100%'],
        ['+ golden examples only', '78%', '44%', '67%'],
        ['Full pipeline', '98%', '100%', '100%'],
      ]}
    />
  </Card>
);

export const figures = [
  {id: 'scorecard', height: 810, Component: Scorecard},
  {id: 'baselines', height: 560, Component: Baselines},
  {id: 'security', height: 920, Component: Security},
  {id: 'pii', height: 600, Component: Pii},
  {id: 'accuracy', height: 710, Component: Spider},
  {id: 'retrieval-cache-latency', height: 1020, Component: Retrieval},
  {id: 'ablation', height: 710, Component: Ablation},
];
