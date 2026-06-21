import { execSync } from 'child_process'
import { writeFileSync, readFileSync, existsSync } from 'fs'

interface Commit {
  hash: string
  type: string
  scope?: string
  subject: string
  author: string
  date: string
  breaking: boolean
}

const TYPE_LABELS: Record<string, string> = {
  feat: '✨ Features',
  fix: '🐛 Bug Fixes',
  perf: '⚡ Performance',
  docs: '📚 Documentation',
  refactor: '♻️ Refactors',
  chore: '🔧 Maintenance',
  test: '🧪 Tests',
}

function getLastTag(): string | null {
  try {
    return execSync('git describe --tags --abbrev=0', { stdio: ['pipe', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    return null
  }
}

function getVersion(): string {
  const pkg = JSON.parse(readFileSync('packages/core/package.json', 'utf-8')) as { version: string }
  return pkg.version
}

function getCommits(): Commit[] {
  const lastTag = getLastTag()
  const range = lastTag ? `${lastTag}..HEAD` : 'HEAD'
  const log = execSync(
    `git log ${range} --pretty=format:"%H|%s|%an|%ad" --date=short`,
    { stdio: ['pipe', 'pipe', 'ignore'] },
  ).toString().trim()

  if (!log) return []

  return log.split('\n').map(line => {
    const [hash = '', subject = '', author = '', date = ''] = line.split('|')
    const match = subject.match(/^(\w+)(\(([^)]+)\))?(!)?:\s*(.+)$/)
    return {
      hash: hash.slice(0, 7),
      type: match?.[1] ?? 'chore',
      scope: match?.[3],
      subject: match?.[5] ?? subject,
      author,
      date,
      breaking: !!match?.[4],
    }
  }).filter(c => c.type in TYPE_LABELS)
}

function formatBlock(version: string, commits: Commit[], date: string): string {
  const groups: Record<string, Commit[]> = {}
  for (const commit of commits) {
    if (!groups[commit.type]) groups[commit.type] = []
    groups[commit.type]!.push(commit)
  }

  const sections = Object.entries(TYPE_LABELS)
    .filter(([type]) => groups[type]?.length)
    .map(([type, label]) => {
      const lines = groups[type]!.map(c => {
        const scope = c.scope ? `**${c.scope}**: ` : ''
        const breaking = c.breaking ? ' ⚠️ **BREAKING**' : ''
        return `- ${scope}${c.subject} (${c.hash})${breaking}`
      }).join('\n')
      return `### ${label}\n\n${lines}`
    }).join('\n\n')

  return `## [${version}] — ${date}\n\n${sections}\n`
}

function run() {
  const version = getVersion()
  const changelogPath = 'CHANGELOG.md'
  const existing = existsSync(changelogPath) ? readFileSync(changelogPath, 'utf-8') : '# Changelog\n\n'

  if (existing.includes(`## [${version}]`)) {
    console.log(`Changelog already has a block for v${version} — skipping.`)
    return
  }

  const commits = getCommits()
  if (commits.length === 0) {
    console.log('No new commits to changelog.')
    return
  }

  const date = new Date().toISOString().split('T')[0]!
  const block = formatBlock(version, commits, date)
  const header = existing.startsWith('# Changelog') ? existing : `# Changelog\n\n${existing}`
  const updated = header.replace('# Changelog\n\n', `# Changelog\n\n${block}\n`)

  writeFileSync(changelogPath, updated)
  console.log(`✅ Changelog updated for v${version}`)
}

run()
