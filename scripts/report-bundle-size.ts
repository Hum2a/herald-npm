import { statSync, existsSync, writeFileSync, mkdirSync } from 'fs'
import { execSync } from 'child_process'

const PACKAGES = [
  { name: '@techystuff/herald-core', distPath: 'packages/core/dist/index.mjs', thresholdBytes: 10_240 },
  { name: '@techystuff/herald-react', distPath: 'packages/react/dist/index.mjs', thresholdBytes: 8_192 },
  { name: '@techystuff/herald-vue', distPath: 'packages/vue/dist/index.mjs', thresholdBytes: 8_192 },
  { name: '@techystuff/herald-svelte', distPath: 'packages/svelte/dist/index.mjs', thresholdBytes: 8_192 },
]

function formatBytes(b: number): string {
  return b < 1024 ? `${b} B` : `${(b / 1024).toFixed(2)} KB`
}

const rows = PACKAGES.map(pkg => {
  const size = existsSync(pkg.distPath) ? statSync(pkg.distPath).size : 0
  const overBudget = size > pkg.thresholdBytes
  return { ...pkg, size, overBudget }
})

const date = new Date().toISOString()
const report = `# Bundle Size Report

Generated: ${date}

| Package | Size | Budget | Status |
|---|---|---|---|
${rows.map(r => `| \`${r.name}\` | ${formatBytes(r.size)} | ${formatBytes(r.thresholdBytes)} | ${r.overBudget ? '🔴 Over budget' : '🟢 OK'} |`).join('\n')}
`

mkdirSync('reports', { recursive: true })
writeFileSync('reports/bundle-size.md', report)
console.log('✅ Bundle size report written')

const failed = rows.filter(r => r.overBudget)
if (failed.length) {
  console.error(`\n🔴 ${failed.length} package(s) over budget:`)
  failed.forEach(r => console.error(`  ${r.name}: ${formatBytes(r.size)} > ${formatBytes(r.thresholdBytes)}`))
  process.exit(1)
}
