import { execSync } from 'child_process'
import { writeFileSync, mkdirSync } from 'fs'

const TARGETS = [
  { label: '@herald/core', path: 'packages/core/src' },
  { label: '@herald/react', path: 'packages/react/src' },
  { label: '@herald/vue', path: 'packages/vue/src' },
  { label: '@herald/svelte', path: 'packages/svelte/src' },
  { label: 'apps/web', path: 'apps/web/src' },
  { label: 'scripts', path: 'scripts' },
]

function countLoc(dir: string): number {
  try {
    const result = execSync(
      `find ${dir} -name "*.ts" -o -name "*.tsx" 2>/dev/null | xargs wc -l 2>/dev/null | tail -1`
    ).toString().trim()
    return parseInt(result.split(/\s+/)[0] ?? '0') || 0
  } catch {
    return 0
  }
}

const rows = TARGETS.map(t => ({ ...t, loc: countLoc(t.path) }))
const total = rows.reduce((sum, r) => sum + r.loc, 0)
const date = new Date().toISOString()

const report = `# Lines of Code Report

Generated: ${date}

| Package | LOC |
|---|---|
${rows.map(r => `| \`${r.label}\` | ${r.loc.toLocaleString()} |`).join('\n')}
| **Total** | **${total.toLocaleString()}** |
`

mkdirSync('reports', { recursive: true })
writeFileSync('reports/loc.md', report)
console.log(`✅ LOC report written — ${total.toLocaleString()} total lines`)
