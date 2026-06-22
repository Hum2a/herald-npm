import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'

const TARGETS = [
  { label: '@techystuff/herald-core', path: 'packages/core/src' },
  { label: '@techystuff/herald-react', path: 'packages/react/src' },
  { label: '@techystuff/herald-vue', path: 'packages/vue/src' },
  { label: '@techystuff/herald-svelte', path: 'packages/svelte/src' },
  { label: 'apps/web', path: 'apps/web/src' },
  { label: 'scripts', path: 'scripts' },
]

const EXTENSIONS = new Set(['.ts', '.tsx'])

function countLoc(dir: string): number {
  let total = 0

  function walk(current: string) {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const fullPath = join(current, entry.name)
      if (entry.isDirectory()) {
        walk(fullPath)
        continue
      }
      if (!EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf('.')))) continue
      const lines = readFileSync(fullPath, 'utf-8').split('\n').length
      total += lines
    }
  }

  try {
    if (!statSync(dir).isDirectory()) return 0
    walk(dir)
    return total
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
