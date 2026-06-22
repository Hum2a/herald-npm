#!/usr/bin/env node
/**
 * Build, verify, and publish @herald/core and @herald/react to npm.
 *
 * Usage:
 *   node scripts/publish-packages.mjs              # publish
 *   node scripts/publish-packages.mjs --dry-run    # npm publish --dry-run
 *   node scripts/publish-packages.mjs --skip-tests # skip test step
 *   node scripts/publish-packages.mjs --allow-prerelease
 */

import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'

const PACKAGES = [
  { name: '@herald/core', dir: 'packages/core' },
  { name: '@herald/react', dir: 'packages/react' },
] 

const dryRun = process.argv.includes('--dry-run')
const allowPrerelease = process.argv.includes('--allow-prerelease')
const skipTests = process.argv.includes('--skip-tests')
const skipAuthCheck = process.argv.includes('--skip-auth-check') || dryRun

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' })
}

function readPkg(dir) {
  return JSON.parse(readFileSync(`${dir}/package.json`, 'utf-8'))
}

function assertPublishReady() {
  const versions = PACKAGES.map(({ dir, name }) => {
    const pkg = readPkg(dir)
    if (!pkg.files?.includes('dist')) {
      throw new Error(`${name} must publish only dist/ — check package.json files field`)
    }
    if (pkg.private) {
      throw new Error(`${name} is private and cannot be published`)
    }
    return pkg.version
  })

  if (new Set(versions).size !== 1) {
    throw new Error(`Version mismatch: ${PACKAGES.map((p, i) => `${p.name}@${versions[i]}`).join(', ')}`)
  }

  const version = versions[0]
  if (!allowPrerelease && version.includes('-')) {
    throw new Error(`Refusing to publish prerelease ${version} without --allow-prerelease`)
  }

  return version
}

function assertLoggedIn() {
  if (skipAuthCheck) return
  try {
    const user = execSync('npm whoami', { encoding: 'utf-8' }).trim()
    console.log(`npm user: ${user}`)
  } catch {
    throw new Error('Not logged in to npm. Run: npm login')
  }
}

function assertDistBuilt() {
  for (const { dir, name } of PACKAGES) {
    const distMain = `${dir}/dist/index.js`
    const distTypes = `${dir}/dist/index.d.ts`
    if (!existsSync(distMain) || !existsSync(distTypes)) {
      throw new Error(`${name} is missing built dist/ output. Run: npm run build -w ${name}`)
    }
  }
}

const version = assertPublishReady()
assertLoggedIn()

console.log(`\nPublishing Herald packages at v${version}${dryRun ? ' (dry run)' : ''}...\n`)

if (!skipTests) {
  console.log('Running tests...')
  run('npm run test -w @herald/core -w @herald/react')
}

console.log('Building packages...')
run('npm run build -w @herald/core -w @herald/react')
assertDistBuilt()

const publishFlag = dryRun ? '--dry-run' : ''
for (const { name } of PACKAGES) {
  console.log(`\n→ npm publish ${name}@${version}${dryRun ? ' (dry run)' : ''}`)
  run(`npm publish -w ${name} --access public ${publishFlag}`.trim())
}

console.log(dryRun
  ? '\n✅ Dry run complete — no packages were published'
  : `\n✅ Published @herald/core@${version} and @herald/react@${version}`)
console.log(`   https://www.npmjs.com/package/@herald/core`)
console.log(`   https://www.npmjs.com/package/@herald/react`)
