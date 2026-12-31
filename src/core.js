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
export function formatText(r){
  const lines = ["=== Markdown Lint ===", r.summary || "", ""];
  if (r.metrics) lines.push("Metrics: " + Object.entries(r.metrics).filter(([,v]) => typeof v !== "object").map(([k,v]) => k + "=" + v).join(", "));
  const items = Array.isArray(r.items) ? r.items : [];
  lines.push("", "Findings (" + items.length + "):");
  items.forEach((f, i) => lines.push((i + 1) + "). [" + (f.level || "info") + "] " + (f.where || "-") + " " + (f.id || "") + ": " + (f.message || "")));
  return lines.join("\n");
}
export function formatJson(r){ return JSON.stringify(r, null, 2); }
