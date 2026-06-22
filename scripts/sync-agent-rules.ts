import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'

const RULES_DIR = 'docs/AGENT_RULES'
const IGNORE_SOURCE = 'docs/AGENT_IGNORE'
const CURSOR_DIR = '.cursor/rules'

const FLAT_TARGETS = [
  '.claude/CLAUDE.md',
  '.windsurfrules',
  '.aiderrules',
  'copilot-instructions.md',
]

const IGNORE_TARGETS = [
  '.cursorignore',
  '.aiderignore',
  '.codeiumignore',
  '.claudeignore',
]

function readRulesInOrder(): string[] {
  return readdirSync(RULES_DIR)
    .filter(f => f.endsWith('.md'))
    .sort()
    .map(f => readFileSync(join(RULES_DIR, f), 'utf-8'))
}

function syncCursor(contents: string[]) {
  mkdirSync(CURSOR_DIR, { recursive: true })
  const files = readdirSync(RULES_DIR).filter(f => f.endsWith('.md')).sort()
  files.forEach((file, i) => {
    const mdcPath = join(CURSOR_DIR, file.replace('.md', '.mdc'))
    writeFileSync(mdcPath, contents[i]!)
  })
  console.log(`✅ Synced ${files.length} rules to ${CURSOR_DIR}`)
}

function syncFlat(contents: string[], targets: string[]) {
  const combined = contents.join('\n\n---\n\n')
  for (const target of targets) {
    mkdirSync(target.split('/').slice(0, -1).join('/') || '.', { recursive: true })
    writeFileSync(target, combined)
    console.log(`✅ Synced → ${target}`)
  }
}

function syncIgnore() {
  const content = readFileSync(IGNORE_SOURCE, 'utf-8')
  for (const target of IGNORE_TARGETS) {
    writeFileSync(target, content)
    console.log(`✅ Synced ignore → ${target}`)
  }
}

const contents = readRulesInOrder()
syncCursor(contents)
syncFlat(contents, FLAT_TARGETS)
syncIgnore()
