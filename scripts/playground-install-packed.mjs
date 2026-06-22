#!/usr/bin/env node
/**
 * Build herald packages, npm pack them, and install the tarballs into the playground app.
 * This mirrors what a consumer gets after `npm install @techystuff/herald-*`.
 *
 * Usage:
 *   node scripts/playground-install-packed.mjs
 *   node scripts/playground-install-packed.mjs --restore   # back to workspace "*"
 */

import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PLAYGROUND = join(REPO_ROOT, 'apps/playground')
const PKG_PATH = join(PLAYGROUND, 'package.json')
const VENDOR = join(PLAYGROUND, 'vendor')

const PACKAGES = [
  { name: '@techystuff/herald-core', dir: 'packages/core' },
  { name: '@techystuff/herald-react', dir: 'packages/react' },
]

const restore = process.argv.includes('--restore')

function run(cmd, cwd = REPO_ROOT) {
  execSync(cmd, { cwd, stdio: 'inherit' })
}

function readPlaygroundPkg() {
  return JSON.parse(readFileSync(PKG_PATH, 'utf-8'))
}

function writePlaygroundPkg(pkg) {
  writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 2) + '\n')
}

function cleanVendor() {
  if (!existsSync(VENDOR)) return
  for (const file of readdirSync(VENDOR)) {
    if (file.endsWith('.tgz')) unlinkSync(join(VENDOR, file))
  }
}

if (restore) {
  const pkg = readPlaygroundPkg()
  for (const { name } of PACKAGES) {
    pkg.dependencies[name] = '*'
  }
  writePlaygroundPkg(pkg)
  run('npm install -w herald-playground')
  console.log('✅ Playground restored to workspace "*" dependencies')
  process.exit(0)
}

console.log('Building publishable packages...')
run('npm run build -w @techystuff/herald-core -w @techystuff/herald-react')

mkdirSync(VENDOR, { recursive: true })
cleanVendor()

const pkg = readPlaygroundPkg()
const packed = []

for (const { name, dir } of PACKAGES) {
  const pkgDir = join(REPO_ROOT, dir)
  const filename = execSync(`npm pack --pack-destination "${VENDOR}"`, {
    cwd: pkgDir,
    encoding: 'utf-8',
  }).trim()
  pkg.dependencies[name] = `file:./vendor/${filename}`
  packed.push(`${name} → vendor/${filename}`)
}

writePlaygroundPkg(pkg)
run('npm install -w herald-playground')

console.log('\n✅ Playground installed from packed tarballs:')
for (const line of packed) console.log(`   ${line}`)
console.log('\nRun: npm run dev:playground')
