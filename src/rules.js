/* Declarative rule registry and severity scoring. Pure, no I/O. */
export const TOOL = "markdown-lint";
export const VERSION = "1.0.0";
export const SEVERITY_WEIGHT = { high: 25, warn: 10, info: 2 };
export const RULES = [
  {
    "id": "SKIPPED_HEADING",
    "level": "warn",
    "message": "Heading jumps from H1 to H3",
    "fix": "Review line 3 and align it with the documented SKIPPED_HEADING rule."
  },
  {
    "id": "EMPTY_LINK",
    "level": "high",
    "message": "Empty link target",
    "fix": "Review line 5 and align it with the documented EMPTY_LINK rule."
  },
  {
    "id": "TRAILING_SPACE",
    "level": "info",
    "message": "Trailing whitespace",
    "fix": "Review line 5 and align it with the documented TRAILING_SPACE rule."
  }
];

export function scoreReport(report){
  const items = Array.isArray(report && report.items) ? report.items : [];
  const counts = { high: 0, warn: 0, info: 0 };
  let penalty = 0;
  items.forEach(function(f){
    const level = Object.prototype.hasOwnProperty.call(SEVERITY_WEIGHT, f.level) ? f.level : 'info';
    counts[level] += 1;
    penalty += SEVERITY_WEIGHT[level];
  });
  const score = Math.max(0, Math.min(100, 100 - penalty));
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'E';
  return { score: score, grade: grade, counts: counts };
}

export function rulesFromFindings(report){
  const byId = {}; RULES.forEach(function(r){ byId[r.id] = r; });
  const used = {};
  (report && report.items || []).forEach(function(f){ used[f.id || 'RULE'] = true; });
  return Object.keys(used).map(function(id){ return byId[id] || { id: id, level: 'info', message: id, fix: 'Inspect the documented input contract.' }; });
}
