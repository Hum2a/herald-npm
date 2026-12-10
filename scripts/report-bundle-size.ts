import { statSync, existsSync, writeFileSync, mkdirSync, readdirSync } from 'fs'

const PACKAGES = [
  { name: '@techystuff/herald-core', distDir: 'packages/core/dist', thresholdBytes: 20_480 },
  { name: '@techystuff/herald-react', distDir: 'packages/react/dist', thresholdBytes: 20_480 },
  { name: '@techystuff/herald-vue', distDir: 'packages/vue/dist', thresholdBytes: 24_576 },
  { name: '@techystuff/herald-svelte', distDir: 'packages/svelte/dist', thresholdBytes: 81_920 },
  { name: '@techystuff/herald-adapter-json', distDir: 'packages/adapters/json/dist', thresholdBytes: 8_192 },
  { name: '@techystuff/herald-adapter-github', distDir: 'packages/adapters/github-releases/dist', thresholdBytes: 8_192 },
  { name: '@techystuff/herald-adapter-rss', distDir: 'packages/adapters/rss/dist', thresholdBytes: 8_192 },
  { name: '@techystuff/herald-adapter-atom', distDir: 'packages/adapters/atom/dist', thresholdBytes: 8_192 },
]

function distSize(distDir: string): number {
  const mjs = `${distDir}/index.mjs`
  if (existsSync(mjs)) return statSync(mjs).size
  if (!existsSync(distDir)) return 0
  return readdirSync(distDir)
    .filter(name => name.endsWith('.js'))
    .reduce((total, name) => total + statSync(`${distDir}/${name}`).size, 0)
}

function formatBytes(b: number): string {
  return b < 1024 ? `${b} B` : `${(b / 1024).toFixed(2)} KB`
}

const rows = PACKAGES.map(pkg => {
  const size = distSize(pkg.distDir)
  const overBudget = size === 0 || size > pkg.thresholdBytes
  return { ...pkg, size, overBudget }
})

const date = new Date().toISOString()
const report = `# Bundle Size Report

Generated: ${date}

Sizes are the ESM entry (\`index.mjs\`). The Svelte package has no single bundle, so its size is every emitted \`.js\` file. Its \`.svelte\` components compile in the app.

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
