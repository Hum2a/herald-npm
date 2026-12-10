import { cpSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, '../../packages/core/src/releases')
const target = join(root, 'public/releases')

if (!existsSync(source)) {
  console.log('No release files to copy.')
  process.exit(0)
}

mkdirSync(target, { recursive: true })
cpSync(source, target, {
  recursive: true,
  filter: (path) => statSync(path).isDirectory() || path.endsWith('.json'),
})
console.log('✅ Copied release JSON to public/releases/')
