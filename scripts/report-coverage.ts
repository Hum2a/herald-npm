import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'

interface CoverageMetric {
  total: number
  covered: number
  skipped: number
  pct: number
}

interface CoverageSummary {
  total: {
    lines: CoverageMetric
    statements: CoverageMetric
    functions: CoverageMetric
    branches: CoverageMetric
  }
}

const PACKAGES = [
  { name: '@techystuff/herald-core', path: 'packages/core/coverage/coverage-summary.json' },
  { name: '@techystuff/herald-react', path: 'packages/react/coverage/coverage-summary.json' },
]

function readCoverage(pkg: { name: string; path: string }) {
  if (!existsSync(pkg.path)) {
    return { ...pkg, lines: 0, functions: 0, branches: 0, statements: 0, missing: true }
  }

  const summary = JSON.parse(readFileSync(pkg.path, 'utf-8')) as CoverageSummary
  return {
    ...pkg,
    lines: summary.total.lines.pct,
    functions: summary.total.functions.pct,
    branches: summary.total.branches.pct,
    statements: summary.total.statements.pct,
    missing: false,
  }
}

const rows = PACKAGES.map(readCoverage)
const date = new Date().toISOString()

const report = `# Coverage Report

Generated: ${date}

| Package | Lines | Functions | Branches | Statements |
|---|---|---|---|---|
${rows.map(r => r.missing
  ? `| \`${r.name}\` | — | — | — | — (no report) |`
  : `| \`${r.name}\` | ${r.lines.toFixed(1)}% | ${r.functions.toFixed(1)}% | ${r.branches.toFixed(1)}% | ${r.statements.toFixed(1)}% |`
).join('\n')}
`

mkdirSync('reports', { recursive: true })
writeFileSync('reports/coverage.md', report)
console.log('✅ Coverage report written')
