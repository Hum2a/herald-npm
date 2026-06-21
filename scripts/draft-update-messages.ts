import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'

/** Matches HeraldEntry — dates are ISO strings in JSON. */
interface ReleaseEntry {
  id: string
  title: string
  body: string
  version?: string
  tags?: string[]
  date: string
  url?: string
}

const TYPE_TAGS: Record<string, string> = {
  feat: 'feature',
  fix: 'bugfix',
  perf: 'performance',
  docs: 'docs',
  refactor: 'refactor',
  chore: 'maintenance',
  test: 'test',
}

function getVersion(): string {
  return (JSON.parse(readFileSync('packages/core/package.json', 'utf-8')) as { version: string }).version
}

function extractLatestBlock(changelog: string): string | null {
  const blocks = changelog.split(/^## /m).slice(1)
  return blocks[0] ?? null
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48)
}

/** Deterministic fallback when ANTHROPIC_API_KEY is unavailable (local dev / dry-run). */
function draftFromChangelog(version: string, block: string): ReleaseEntry[] {
  const releaseDate = new Date().toISOString()
  const lines = block.split('\n').filter(line => line.startsWith('- '))
  const entries: ReleaseEntry[] = []

  for (const [index, line] of lines.entries()) {
    const text = line.replace(/^- /, '').replace(/\s*\([0-9a-f]+\)$/i, '').trim()
    const scopeMatch = text.match(/^\*\*([^*]+)\*\*:\s*(.+)$/)
    const scope = scopeMatch?.[1]
    const subject = scopeMatch?.[2] ?? text
    const breaking = subject.includes('BREAKING')
    const cleanSubject = subject.replace(/⚠️\s*\*\*BREAKING\*\*/g, '').trim()

    let type = 'chore'
    for (const section of block.split('### ')) {
      if (!section.includes(cleanSubject) && !section.includes(text)) continue
      if (section.includes('Features')) type = 'feat'
      else if (section.includes('Bug Fixes')) type = 'fix'
      else if (section.includes('Performance')) type = 'perf'
      else if (section.includes('Documentation')) type = 'docs'
      else if (section.includes('Refactors')) type = 'refactor'
      else if (section.includes('Tests')) type = 'test'
    }

    const id = `${version}-${scope ?? type}-${slugify(cleanSubject) || index}`
    entries.push({
      id,
      title: cleanSubject,
      body: scope
        ? `${cleanSubject} (${scope})`
        : cleanSubject,
      version,
      tags: [TYPE_TAGS[type] ?? 'maintenance', ...(breaking ? ['breaking'] : [])],
      date: releaseDate,
    })
  }

  if (entries.length === 0) {
    entries.push({
      id: `${version}-release`,
      title: `Herald v${version}`,
      body: `Herald v${version} is now available.`,
      version,
      tags: ['release'],
      date: releaseDate,
    })
  }

  return entries
}

async function callClaude(version: string, block: string): Promise<ReleaseEntry[]> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env['ANTHROPIC_API_KEY'] ?? '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: `You convert raw changelog entries into friendly, concise update messages
for display in a "What's New" UI widget. Each message should be 1-2 sentences,
human and warm in tone, focused on user benefit not technical detail.
Respond ONLY with valid JSON — a JSON array matching this exact shape, no preamble or markdown:
[{ "id": string, "title": string, "body": string, "version": string, "tags": string[], "date": string }]
Use ISO-8601 for date. Set version to "${version}" on every entry. Use stable kebab-case ids prefixed with "${version}-".`,
      messages: [{ role: 'user', content: block }],
    }),
  })

  if (!response.ok) {
    throw new Error(`Anthropic API returned ${response.status}: ${await response.text()}`)
  }

  const data = await response.json() as { content: Array<{ type: string; text: string }> }
  const text = data.content.find(b => b.type === 'text')?.text ?? '[]'
  const parsed = JSON.parse(text) as ReleaseEntry[]

  if (!Array.isArray(parsed)) {
    throw new Error('Claude response was not a HeraldEntry array')
  }

  return parsed.map(entry => ({
    ...entry,
    version: entry.version ?? version,
    date: entry.date ?? new Date().toISOString(),
  }))
}

async function draftUpdateMessages() {
  const version = getVersion()
  const changelogPath = 'CHANGELOG.md'

  if (!existsSync(changelogPath)) {
    console.log('CHANGELOG.md not found — run script:generate-changelog first.')
    return
  }

  const changelog = readFileSync(changelogPath, 'utf-8')
  const versionBlock = extractLatestBlock(changelog)

  if (!versionBlock) {
    console.log('No changelog block found.')
    return
  }

  const useFallback = !process.env['ANTHROPIC_API_KEY'] || process.argv.includes('--dry-run')
  const entries = useFallback
    ? draftFromChangelog(version, versionBlock)
    : await callClaude(version, versionBlock)

  mkdirSync('packages/core/src/releases', { recursive: true })
  const outputPath = `packages/core/src/releases/${version}.json`
  writeFileSync(outputPath, JSON.stringify(entries, null, 2))

  console.log(`✅ Update messages drafted → ${outputPath} (${entries.length} entries${useFallback ? ', local fallback' : ''})`)
}

draftUpdateMessages().catch(err => {
  console.error(err)
  process.exit(1)
})
