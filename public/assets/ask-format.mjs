export const ASK_FORMATS = ['auto', 'answer', 'table', 'flowchart'];

export function answerFormat(question, preferred = 'auto') {
  if (preferred !== 'auto' && ASK_FORMATS.includes(preferred)) return preferred;
  const q = question.normalize('NFKC').toLowerCase();
  if (/\b(?:flow[\s-]?chart|process diagram)\b|பாய்வுப்படம்|பாய்வு\s*விளக்கப்படம்/u.test(q)) return 'flowchart';
  if (/\b(?:table|tabulate|side.by.side)\b|அட்டவணை/u.test(q)) return 'table';
  return 'answer';
}

export function formatInstruction(format) {
  if (format === 'table') return ' Return only a compact table: exactly two or three columns separated by a pipe, first line headings, then exactly two or three data rows on separate lines. No leading pipes, Markdown separators, labels, or explanations. Use very short cells.';
  if (format === 'flowchart') return ' Return only a short linear flowchart with exactly three or four steps separated by the | character. Each step should be one short phrase. No numbering, code, headings, branches, or explanation.';
  return '';
}

export function parseArtifact(format, raw, scrub = x => x.trim()) {
  if (typeof raw !== 'string' || raw.length > 2400) return null;
  const cell = (value, limit) => {
    const result = scrub(value.trim());
    return typeof result === 'string' && result.length <= limit && /[\p{L}\p{N}]/u.test(result) ? result : null;
  };
  if (format === 'table') {
    const lines = raw.trim().split(/\r?\n/u).filter(line => line.trim());
    if (lines.length < 3 || lines.length > 5) return null;
    const all = lines.map(line => line.trim().replace(/^\||\|$/gu, '').split('|'));
    const usable = all.filter(row => !row.every(x => /^\s*:?-{2,}:?\s*$/u.test(x)));
    const [header, ...rows] = usable;
    if (!header || header.length < 2 || header.length > 3 || rows.length < 2 || rows.length > 3 ||
        !rows.every(row => row.length === header.length)) return null;
    const columns = header.map(value => cell(value, 45));
    const cells = rows.map(row => row.map(value => cell(value, 130)));
    if (columns.includes(null) || cells.some(row => row.includes(null))) return null;
    return { kind: 'table', columns, rows: cells };
  }
  if (format === 'flowchart') {
    const pieces = raw.trim().split(/\s*(?:\||→|\r?\n)\s*/u).filter(Boolean);
    if (pieces.length < 3 || pieces.length > 4) return null;
    const steps = pieces.map(value => cell(value.replace(/^\d+[.)]\s*/u, ''), 125));
    return steps.includes(null) ? null : { kind: 'flowchart', steps };
  }
  return null;
}

export function checkArtifact(x) {
  const field = (v, n) => typeof v === 'string' && v.trim().length > 0 && v.length <= n;
  if (x?.kind === 'table' && Array.isArray(x.columns) && x.columns.length >= 2 && x.columns.length <= 3 &&
    x.columns.every(c => field(c, 45)) && Array.isArray(x.rows) && x.rows.length >= 2 && x.rows.length <= 3 &&
    x.rows.every(row => Array.isArray(row) && row.length === x.columns.length && row.every(c => field(c, 130)))) return x;
  if (x?.kind === 'flowchart' && Array.isArray(x.steps) && x.steps.length >= 3 && x.steps.length <= 4 &&
    x.steps.every(v => field(v, 125))) return x;
  return null;
}
