import React from 'react';
import {AbsoluteFill} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Inter';

const {fontFamily} = loadFont('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']});

export const c = {
  bg: '#0f172a',
  panel: '#1e293b',
  line: '#334155',
  text: '#f1f5f9',
  muted: '#94a3b8',
  accent: '#38bdf8',
  accentSoft: 'rgba(56,189,248,0.14)',
  good: '#4ade80',
  bad: '#f87171',
};

// The card paints its own background, so it reads the same on GitHub's light and dark themes.
export const Card: React.FC<{title: string; subtitle: string; note?: string; children: React.ReactNode}> = ({title, subtitle, note, children}) => (
  <AbsoluteFill style={{background: c.bg, color: c.text, fontFamily, padding: 56, display: 'flex', flexDirection: 'column'}}>
    <div style={{fontSize: 46, fontWeight: 700}}>{title}</div>
    <div style={{fontSize: 27, color: c.muted, marginTop: 8, marginBottom: 34}}>{subtitle}</div>
    <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>{children}</div>
    {note ? <div style={{fontSize: 24, color: c.muted}}>{note}</div> : null}
  </AbsoluteFill>
);

/** A table. `highlight` is the row to draw attention to; the first column is left aligned, the rest centred. */
export const Table: React.FC<{head: string[]; rows: string[][]; widths: number[]; highlight?: number; size?: number}> = ({
  head,
  rows,
  widths,
  highlight,
  size = 31,
}) => {
  const grid: React.CSSProperties = {display: 'grid', gridTemplateColumns: widths.map((w) => `${w}fr`).join(' '), alignItems: 'center'};
  const cell = (i: number): React.CSSProperties => ({padding: '0 22px', textAlign: i === 0 ? 'left' : 'center'});
  return (
    <div style={{border: `2px solid ${c.line}`, borderRadius: 18, overflow: 'hidden', marginBottom: 28}}>
      <div style={{...grid, background: c.panel, height: 70, fontSize: 25, fontWeight: 600, color: c.muted}}>
        {head.map((h, i) => (
          <div key={i} style={cell(i)}>{h}</div>
        ))}
      </div>
      {rows.map((row, r) => (
        <div
          key={r}
          style={{...grid, height: 76, fontSize: size, borderTop: `2px solid ${c.line}`, background: r === highlight ? c.accentSoft : 'transparent'}}
        >
          {row.map((v, i) => (
            <div key={i} style={{...cell(i), fontWeight: r === highlight ? 700 : 500, color: r === highlight && i > 0 ? c.accent : c.text}}>
              {v}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};
