#!/usr/bin/env node
/**
 * Build, verify, and publish @techystuff/herald-core and @techystuff/herald-react to npm.
 *
 * Usage:
 *   node scripts/publish-packages.mjs              # publish
 *   node scripts/publish-packages.mjs --dry-run    # npm publish --dry-run
 *   node scripts/publish-packages.mjs --skip-tests # skip test step
 *   node scripts/publish-packages.mjs --allow-prerelease
 *   node scripts/publish-packages.mjs --otp=123456   # npm 2FA
 */

import { execSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ORG = 'techystuff'
const GITHUB_REPO = 'Hum2a/herald-npm'

const PACKAGES = [
  { name: '@techystuff/herald-core', dir: 'packages/core' },
  { name: '@techystuff/herald-react', dir: 'packages/react' },
]

const dryRun = process.argv.includes('--dry-run')
const allowPrerelease = process.argv.includes('--allow-prerelease')
const skipTests = process.argv.includes('--skip-tests')
const skipAuthCheck = process.argv.includes('--skip-auth-check') || dryRun

function parseOtp(argv) {
  const inline = argv.find(a => a.startsWith('--otp='))
  if (inline) return inline.slice('--otp='.length)
  const idx = argv.indexOf('--otp')
  if (idx >= 0 && argv[idx + 1] && !argv[idx + 1].startsWith('-')) return argv[idx + 1]
  return process.env.NPM_OTP || process.env.npm_config_otp || ''
}

const otp = parseOtp(process.argv)
const otpFlag = otp && !dryRun ? `--otp=${otp}` : ''

function run(cmd, cwd = REPO_ROOT) {
  const env = otp && !dryRun
    ? { ...process.env, NPM_CONFIG_OTP: otp }
    : process.env
  execSync(cmd, { cwd, stdio: 'inherit', env })
}

function readPkg(dir) {
  return JSON.parse(readFileSync(join(REPO_ROOT, dir, 'package.json'), 'utf-8'))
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
    const user = execSync('npm whoami', { encoding: 'utf-8', cwd: REPO_ROOT }).trim()
    console.log(`npm user: ${user}`)
  } catch {
    throw new Error('Not logged in to npm. Run: npm login')
  }
}

function assertOrgAccess() {
  if (skipAuthCheck) return
  try {
    const orgs = execSync(`npm org ls ${ORG}`, { encoding: 'utf-8', cwd: REPO_ROOT }).trim()
    if (!orgs) {
      console.warn(`Warning: no members listed for @${ORG} — continuing anyway`)
      return
    }
    console.log(`npm org @${ORG}: ${orgs.replace(/\s+/g, ' ')}`)
  } catch (err) {
    const msg = String(err?.stderr ?? err?.message ?? err)
    if (msg.includes('403') || msg.includes('401')) {
      console.warn(
        `Warning: could not verify @${ORG} org access (automation tokens often cannot run npm org ls). ` +
        `Continuing — publish will fail if credentials lack scope access.`,
      )
      return
    }
    throw new Error(
      `Cannot verify @${ORG} org — create it at https://www.npmjs.com/org/create ` +
      `and ensure your npm user is an owner, then run npm login again.`,
    )
  }
}

function assertRepositoryLinked() {
  for (const { dir, name } of PACKAGES) {
    const pkg = readPkg(dir)
    const url = pkg.repository?.url ?? ''
    if (!url.includes(`github.com/${GITHUB_REPO}`)) {
      throw new Error(
        `${name} repository.url must point to github.com/${GITHUB_REPO} — npm uses this to link the package to GitHub`,
      )
    }
    if (!pkg.repository?.directory) {
      throw new Error(`${name} repository.directory is required for monorepo linking on npm`)
    }
    if (!pkg.bugs) {
      throw new Error(`${name} bugs field is required — links npm issues to GitHub`)
    }
  }
}

function assertDistBuilt() {
  for (const { dir, name } of PACKAGES) {
    const distMain = join(REPO_ROOT, dir, 'dist/index.js')
    const distTypes = join(REPO_ROOT, dir, 'dist/index.d.ts')
    if (!existsSync(distMain) || !existsSync(distTypes)) {
      throw new Error(`${name} is missing built dist/ output. Run: npm run build -w ${name}`)
    }
  }
}

function publishPackage({ name, dir }, version) {
  const pkgDir = join(REPO_ROOT, dir)
  const publishFlag = dryRun ? '--dry-run' : ''
  console.log(`\n→ npm publish ${name}@${version}${dryRun ? ' (dry run)' : ''}`)
  try {
    run(`npm publish --access public ${publishFlag} ${otpFlag}`.trim(), pkgDir)
  } catch (err) {
    explainPublishFailure(name, err)
    throw err
  }
}

function explainPublishFailure(name, err) {
  const msg = String(err?.message ?? err)
  if (!msg.includes('404')) return

  console.error(`
╔══════════════════════════════════════════════════════════════════╗
║  npm returned 404 while publishing ${name.padEnd(22)}║
╚══════════════════════════════════════════════════════════════════╝

Common fixes:

1. Re-authenticate (browser SSO may have expired mid-publish):
     npm logout
     npm login

2. Use an Automation token instead of browser login:
     https://www.npmjs.com/settings/~your-user/tokens
     npm config set //registry.npmjs.org/:_authToken YOUR_TOKEN

3. Confirm you own the @techystuff org:
     npm org ls techystuff
   (should show "owner" or "developer")

4. Verify your npm account email:
     https://www.npmjs.com/settings/~your-user/profile

5. First publish to a scope always needs --access public (this script sets it).

6. Retry from the package directory:
     cd ${PACKAGES.find(p => p.name === name)?.dir}
     npm publish --access public
`)
}

const version = assertPublishReady()
assertRepositoryLinked()
assertLoggedIn()
assertOrgAccess()

console.log(`\nPublishing Herald packages at v${version}${dryRun ? ' (dry run)' : ''}...\n`)
if (otp && !dryRun) console.log('Using npm 2FA OTP from --otp / NPM_OTP\n')

if (!skipTests) {
  console.log('Running tests...')
  run('npm run test -w @techystuff/herald-core -w @techystuff/herald-react')
}

console.log('Building packages...')
run('npm run build -w @techystuff/herald-core -w @techystuff/herald-react')
assertDistBuilt()

for (const pkg of PACKAGES) {
  publishPackage(pkg, version)
}

console.log(dryRun
  ? '\n✅ Dry run complete — no packages were published'
  : `\n✅ Published @techystuff/herald-core@${version} and @techystuff/herald-react@${version}`)
console.log(`   https://www.npmjs.com/package/@techystuff/herald-core`)
console.log(`   https://www.npmjs.com/package/@techystuff/herald-react`)
