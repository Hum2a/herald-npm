import { readFileSync, writeFileSync, mkdirSync } from 'fs'

interface ChangelogEntry {
  type: string
  subject: string
  scope?: string
}

interface UpdateMessage {
  id: string
  title: string
  body: string
  tags: string[]
}

async function draftUpdateMessages() {
  const version = (JSON.parse(readFileSync('packages/core/package.json', 'utf-8')) as { version: string }).version
  const changelog = readFileSync('CHANGELOG.md', 'utf-8')

  // Extract the latest version block
  const versionBlock = changelog.split(/^## /m)[1]
  if (!versionBlock) {
    console.log('No changelog block found.')
    return
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env['ANTHROPIC_API_KEY'] ?? '',
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: `You convert raw changelog entries into friendly, concise update messages
for display in a "What's New" UI widget. Each message should be 1-2 sentences,
human and warm in tone, focused on user benefit not technical detail.
Respond ONLY with valid JSON matching this exact shape, no preamble or markdown:
{ "entries": [{ "id": string, "title": string, "body": string, "tags": string[] }] }`,
      messages: [{ role: 'user', content: versionBlock }],
    }),
  })

  const data = await response.json() as { content: Array<{ type: string; text: string }> }
  const text = data.content.find(b => b.type === 'text')?.text ?? ''
  const parsed = JSON.parse(text) as { entries: UpdateMessage[] }

  mkdirSync('packages/core/src/releases', { recursive: true })
  const outputPath = `packages/core/src/releases/${version}.json`
  writeFileSync(outputPath, JSON.stringify({ version, date: new Date().toISOString(), ...parsed }, null, 2))

  console.log(`✅ Update messages drafted → ${outputPath}`)
}

draftUpdateMessages().catch(console.error)
