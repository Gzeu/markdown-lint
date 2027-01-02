/* Deterministic ingest -> normalize -> analyze -> score pipeline. Pure ESM. */
import { TOOL, VERSION, scoreReport, rulesFromFindings } from './rules.js';

export const analyze = function(raw) {
      const lines = String(raw || "").split(/\r?\n/);
      const items = [];
      let prevH = 0, h1 = 0, fences = 0, code = false;
      lines.forEach((line, idx) => {
        const where = "line " + (idx + 1);
        if (/^\s*```/.test(line)) { fences++; code = !code; return; }
        if (code) return;
        const h = line.match(/^(#{1,6})\s+\S/);
        if (h) {
          const lvl = h[1].length;
          if (lvl === 1) h1++;
          if (prevH && lvl > prevH + 1) items.push({id:"SKIPPED_HEADING", level:"warn", where, message:"Heading jumps from H" + prevH + " to H" + lvl});
          prevH = lvl;
        }
        const links = line.match(/\[[^\]]*\]\([^)]*\)/g) || [];
        links.forEach(l => { if (/\]\(\s*\)/.test(l)) items.push({id:"EMPTY_LINK", level:"high", where, message:"Empty link target"}); });
        if (/[ \t]+$/.test(line)) items.push({id:"TRAILING_SPACE", level:"info", where, message:"Trailing whitespace"});
        if (line.length > 120) items.push({id:"LONG_LINE", level:"info", where, message:"Line exceeds 120 characters"});
      });
      if (h1 === 0) items.push({id:"MISSING_H1", level:"warn", where:"document", message:"Document has no level-1 heading"});
      if (h1 > 1) items.push({id:"MULTIPLE_H1", level:"warn", where:"document", message:"Document has " + h1 + " level-1 headings"});
      if (fences % 2 !== 0) items.push({id:"UNCLOSED_FENCE", level:"high", where:"document", message:"Unbalanced Markdown code fence"});
      return {
        tool: "markdown-lint",
        summary: "Linted " + lines.length + " lines with " + items.length + " findings.",
        metrics: {lines:lines.length, headings:h1, findings:items.length},
        items
      };
    };

export function normalizeInput(raw, opts){
  let text = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const maxLines = Math.max(1, Number(opts && opts.maxLines) || 100000);
  const lines = text.split('\n');
  const truncated = lines.length > maxLines;
  return { text: truncated ? lines.slice(0, maxLines).join('\n') : text, truncated: truncated };
}

export function checksum(text){
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function ingest(raw, opts){
  const norm = normalizeInput(raw, opts);
  const bytes = new TextEncoder().encode(norm.text).length;
  return { text: norm.text, bytes: bytes, lines: norm.text ? norm.text.split('\n').length : 0, checksum: checksum(norm.text), truncated: norm.truncated };
}

export function analyzeDocument(raw, opts){
  const input = ingest(raw, opts);
  const parsed = analyze(input.text, opts) || { summary: '', metrics: {}, items: [] };
  const sc = scoreReport(parsed);
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return {
    tool: TOOL,
    version: VERSION,
    summary: parsed.summary || '',
    metrics: Object.assign({}, parsed.metrics || {}, {
      bytes: input.bytes, lines: input.lines, checksum: input.checksum,
      findings: items.length, score: sc.score, grade: sc.grade,
      high: sc.counts.high, warn: sc.counts.warn, info: sc.counts.info
    }),
    score: sc.score,
    grade: sc.grade,
    counts: sc.counts,
    items: items,
    rules: rulesFromFindings(parsed)
  };
}
