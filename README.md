# Markdown Lint

[![CI](https://github.com/gzeu/markdown-lint/actions/workflows/ci.yml/badge.svg)](https://github.com/gzeu/markdown-lint/actions/workflows/ci.yml)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Check Markdown documents for skipped heading levels, multiple H1s, broken link syntax, long lines and unbalanced code fences.

![Workbench](assets/screenshot-desktop.png)

_Interactive workbench — open `index.html` or enable GitHub Pages._

## Features

- Heading level sequence validation
- Detects empty or malformed link targets
- Flags trailing whitespace and overlong lines
- Checks fenced code block balance

## Quick start

```bash
git clone https://github.com/gzeu/markdown-lint.git
cd markdown-lint
npm test
node cli.js --help
```

## Usage

Analyze a file or stdin (text or JSON):

```bash
node cli.js sample.txt
node cli.js - --json < input.txt
node cli.js sample.txt --strict
```

Exit code is `1` in `--strict` mode when a `high` severity finding is present, otherwise `0`.

### CLI

```bash
node cli.js <path|-> [--json] [--strict] [--max-lines N]
```

### Library API

```js
import { analyze, formatText, formatJson } from "./src/core.js";

const report = analyze(sampleText);
console.log(formatText(report));
console.log(formatJson(report));
```

## Browser workbench

Open `index.html` locally (or enable GitHub Pages) for the interactive, offline workbench. No data leaves your browser.

## Development

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE). Security policy: [SECURITY.md](SECURITY.md).

---

## Related local-first tools

- [release-notes](https://github.com/Gzeu/release-notes)
- [semver-check](https://github.com/Gzeu/semver-check)
- [perchance-ai-prompt-library](https://github.com/Gzeu/perchance-ai-prompt-library)

Built as part of the local-first, zero-dependency toolkit family: deterministic CLI + browser workbench, no accounts or API keys.
