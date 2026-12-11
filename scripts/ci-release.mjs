#!/usr/bin/env node
/**
 * On-demand release used by .github/workflows/release.yml.
 *
 * Bumps only the selected Herald packages, updates internal dependency
 * ranges when the new version falls outside the current range, refuses to
 * continue when that version or tag already exists, then publishes in
 * dependency order (core first).
 *
 * Changesets is not used. This script bumps the selected package.json
 * versions directly, including a retry that skips versions already on npm.
 *
 * Usage (GitHub Actions):
 *   RELEASE_PACKAGE=all RELEASE_BUMP=patch node scripts/ci-release.mjs prepare
 *   RELEASE_DRY_RUN=false node scripts/ci-release.mjs publish
 *   node scripts/ci-release.mjs commit
 *   node scripts/ci-release.mjs push
 *   node scripts/ci-release.mjs releases
 */

import { execFileSync } from 'node:child_process'
import { appendFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SCOPE = '@techystuff/'
const DEP_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']
const BUMPS = new Set(['patch', 'minor', 'major'])

/** Publish order is dependency order: core, then adapters, then React. */
export const RELEASE_PACKAGES = [
  { name: '@techystuff/herald-core', dir: 'packages/core' },
  { name: '@techystuff/herald-adapter-json', dir: 'packages/adapters/json' },
  { name: '@techystuff/herald-adapter-rss', dir: 'packages/adapters/rss' },
  { name: '@techystuff/herald-adapter-github', dir: 'packages/adapters/github-releases' },
  { name: '@techystuff/herald-react', dir: 'packages/react' },
]

export function tagFor(name, version) {
  if (!name.startsWith(SCOPE)) {
    throw new Error(`Expected a ${SCOPE} package name, got ${name}`)
  }
  return `${name.slice(SCOPE.length)}@${version}`
}

export function selectReleasePackages(selection) {
  if (selection === 'all') return RELEASE_PACKAGES.map(pkg => ({ ...pkg }))
  const found = RELEASE_PACKAGES.find(pkg => pkg.name === selection)
  if (!found) {
    const names = RELEASE_PACKAGES.map(pkg => pkg.name).join(', ')
    throw new Error(`Unknown package "${selection}". Expected "all" or one of: ${names}`)
  }
  return [{ ...found }]
}

export function bumpVersion(version, bump) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  if (!match) {
    throw new Error(`Cannot bump "${version}". Expected a stable version such as 0.1.0.`)
  }
  if (!BUMPS.has(bump)) {
    throw new Error(`Unknown bump "${bump}". Expected patch, minor, or major.`)
  }
  let major = Number(match[1])
  let minor = Number(match[2])
  let patch = Number(match[3])
  if (bump === 'major') {
    major += 1
    minor = 0
    patch = 0
  } else if (bump === 'minor') {
    minor += 1
    patch = 0
  } else {
    patch += 1
  }
  return `${major}.${minor}.${patch}`
}

function parseVer(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function cmp(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1
  }
  return 0
}

function caretUpper(version) {
  const [major, minor, patch] = version
  if (major > 0) return [major + 1, 0, 0]
  if (minor > 0) return [0, minor + 1, 0]
  return [0, 0, patch + 1]
}

/** True when `range` already allows `version`. Unknown ranges return false. */
export function rangeSatisfies(range, version) {
  if (typeof range !== 'string') return false
  const trimmed = range.trim()
  if (trimmed === '*' || trimmed === 'x' || trimmed === '') return true
  if (trimmed.startsWith('workspace:') || trimmed.startsWith('file:') || trimmed.startsWith('link:')) {
    return true
  }
  if (trimmed.includes(' - ')) return false
  const target = parseVer(version)
  if (!target) return false
  return trimmed.split(/\s+/).filter(Boolean).every(part => satisfiesComparator(part, target))
}

function satisfiesComparator(part, version) {
  let op = '='
  let rest = part
  if (part.startsWith('^')) {
    op = '^'
    rest = part.slice(1)
  } else if (part.startsWith('~')) {
    op = '~'
    rest = part.slice(1)
  } else if (part.startsWith('>=')) {
    op = '>='
    rest = part.slice(2)
  } else if (part.startsWith('<=')) {
    op = '<='
    rest = part.slice(2)
  } else if (part.startsWith('>')) {
    op = '>'
    rest = part.slice(1)
  } else if (part.startsWith('<')) {
    op = '<'
    rest = part.slice(1)
  } else if (part.startsWith('=')) {
    op = '='
    rest = part.slice(1)
  }
  const base = parseVer(rest.trim())
  if (!base) return false
  if (op === '^') return cmp(version, base) >= 0 && cmp(version, caretUpper(base)) < 0
  if (op === '~') return cmp(version, base) >= 0 && cmp(version, [base[0], base[1] + 1, 0]) < 0
  if (op === '>=') return cmp(version, base) >= 0
  if (op === '<=') return cmp(version, base) <= 0
  if (op === '>') return cmp(version, base) > 0
  if (op === '<') return cmp(version, base) < 0
  return cmp(version, base) === 0
}

/** Keep the current range when it already accepts the published version. */
export function rangeForPublished(range, version) {
  if (typeof range !== 'string') return range
  if (rangeSatisfies(range, version)) return range
  return `^${version}`
}

export function buildPlan(root, { selection, bump }) {
  const selected = selectReleasePackages(selection)
  const packages = selected.map(pkg => {
    const pkgPath = join(root, pkg.dir, 'package.json')
    if (!existsSync(pkgPath)) {
      throw new Error(`Missing ${pkgPath} for ${pkg.name}`)
    }
    const json = JSON.parse(readFileSync(pkgPath, 'utf8'))
    if (json.name !== pkg.name) {
      throw new Error(`${pkgPath} is named ${json.name}, expected ${pkg.name}`)
    }
    const from = json.version
    const to = bumpVersion(from, bump)
    return {
      name: pkg.name,
      dir: pkg.dir,
      from,
      to,
      tag: tagFor(pkg.name, to),
    }
  })
  return { selection, bump, packages }
}

/**
 * A version already on npm is skipped so a later package failure can be
 * retried. A tag that exists without that npm version is a hard stop.
 * When every selected package is already published and tagged, there is
 * nothing left to do.
 */
export function classifyRelease(plan, { versionOnNpm, tagExists }) {
  const problems = []
  const packages = plan.packages.map(pkg => {
    const onNpm = versionOnNpm(pkg.name, pkg.to)
    const tagged = tagExists(pkg.tag)
    if (tagged && !onNpm) {
      problems.push(`git tag ${pkg.tag} already exists, and ${pkg.name}@${pkg.to} is not on npm`)
    }
    return { ...pkg, skipPublish: onNpm, skipTag: tagged }
  })
  if (problems.length > 0) {
    throw new Error(
      'Refusing to release. A git tag is already used by a version that is not on npm:\n'
      + problems.map(line => `- ${line}`).join('\n'),
    )
  }
  if (packages.every(pkg => pkg.skipPublish && pkg.skipTag)) {
    const lines = packages.map(pkg => `- ${pkg.name}@${pkg.to} is already on npm and ${pkg.tag} already exists`)
    throw new Error(
      'Refusing to release. Every selected package is already published and tagged:\n'
      + lines.join('\n'),
    )
  }
  return { ...plan, packages }
}

export function nodeSupportsTrustedPublishing(version) {
  const [major = 0, minor = 0] = String(version).split('.').map(Number)
  return major > 22 || (major === 22 && minor >= 14)
}

function listDir(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
}

function workspacePackageFilesSync(root) {
  const files = [join(root, 'package.json')]
  for (const top of ['packages', 'apps']) {
    const base = join(root, top)
    if (!existsSync(base)) continue
    for (const entry of listDir(base)) {
      const pkgJson = join(base, entry, 'package.json')
      if (existsSync(pkgJson)) files.push(pkgJson)
      if (top === 'packages' && entry === 'adapters') {
        for (const adapter of listDir(join(base, entry))) {
          const adapterJson = join(base, entry, adapter, 'package.json')
          if (existsSync(adapterJson)) files.push(adapterJson)
        }
      }
    }
  }
  return files
}

function writeJson(path, data) {
  const next = `${JSON.stringify(data, null, 2)}\n`
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null
  if (current === next) return false
  writeFileSync(path, next)
  return true
}

function relPath(root, path) {
  return relative(root, path).split(sep).join('/')
}

/**
 * Write bumped versions and dependency ranges. Returns repo-relative files
 * that changed, including package-lock.json when its workspace metadata changed.
 */
export function applyPlan(root, plan) {
  const nextVersion = new Map(plan.packages.map(pkg => [pkg.name, pkg.to]))
  const changed = []

  for (const pkg of plan.packages) {
    const path = join(root, pkg.dir, 'package.json')
    const json = JSON.parse(readFileSync(path, 'utf8'))
    json.version = pkg.to
    if (writeJson(path, json)) changed.push(relPath(root, path))
  }

  for (const path of workspacePackageFilesSync(root)) {
    const json = JSON.parse(readFileSync(path, 'utf8'))
    let touched = false
    for (const field of DEP_FIELDS) {
      const deps = json[field]
      if (!deps) continue
      for (const [name, range] of Object.entries(deps)) {
        if (!nextVersion.has(name)) continue
        const updated = rangeForPublished(range, nextVersion.get(name))
        if (updated !== range) {
          deps[name] = updated
          touched = true
        }
      }
    }
    if (touched && writeJson(path, json)) {
      const rel = relPath(root, path)
      if (!changed.includes(rel)) changed.push(rel)
    }
  }

  if (syncLockfile(root, nextVersion)) changed.push('package-lock.json')
  return changed
}

function syncLockfile(root, nextVersion) {
  const lockPath = join(root, 'package-lock.json')
  if (!existsSync(lockPath)) return false
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'))
  let touched = false
  for (const path of workspacePackageFilesSync(root)) {
    const json = JSON.parse(readFileSync(path, 'utf8'))
    const rel = relPath(root, dirname(path))
    const key = rel === '' ? '' : rel
    const entry = lock.packages?.[key]
    if (!entry) continue
    if (json.version && entry.version && entry.version !== json.version) {
      entry.version = json.version
      touched = true
    }
    for (const field of DEP_FIELDS) {
      if (!json[field] || !entry[field]) continue
      for (const [name, range] of Object.entries(json[field])) {
        if (!name.startsWith(SCOPE)) continue
        if (!nextVersion.has(name)) continue
        if (entry[field][name] !== range) {
          entry[field][name] = range
          touched = true
        }
      }
    }
  }
  if (!touched) return false
  writeJson(lockPath, lock)
  return true
}

export function versionOnNpm(name, version) {
  let stdout = ''
  try {
    stdout = execFileSync('npm', ['view', name, 'versions', '--json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (err) {
    const message = `${err.stderr || ''}${err.message || ''}`
    if (message.includes('E404') || message.includes('404')) return false
    throw new Error(`Could not check npm for ${name}@${version}. Refusing to publish.\n${message.trim()}`)
  }
  const parsed = JSON.parse(stdout)
  const versions = Array.isArray(parsed) ? parsed : [parsed]
  return versions.includes(version)
}

export function gitTagExists(tag, cwd = REPO_ROOT) {
  try {
    execFileSync('git', ['rev-parse', '-q', '--verify', `refs/tags/${tag}`], {
      cwd,
      stdio: 'ignore',
    })
    return true
  } catch {
    return false
  }
}

function planPath() {
  if (process.env.RELEASE_PLAN) return process.env.RELEASE_PLAN
  return join(tmpdir(), 'herald-release-plan.json')
}

function readPlan() {
  const path = planPath()
  if (!existsSync(path)) {
    throw new Error(`Release plan not found at ${path}. Run prepare first.`)
  }
  return JSON.parse(readFileSync(path, 'utf8'))
}

function writePlan(plan) {
  const path = planPath()
  writeFileSync(path, `${JSON.stringify(plan, null, 2)}\n`)
  return path
}

function isDryRun() {
  if (process.env.RELEASE_DRY_RUN === 'true') return true
  if (process.env.RELEASE_DRY_RUN === 'false') return false
  if (process.argv.includes('--dry-run')) return true
  if (process.env.GITHUB_ACTIONS === 'true') return false
  return true
}

function writeSummary(plan) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY
  if (!summaryPath) return
  const lines = [
    '### Release plan',
    '',
    `Selection: \`${plan.selection}\` · bump: \`${plan.bump}\``,
    '',
    '| Package | From | To | Tag |',
    '|---|---|---|---|',
    ...plan.packages.map(pkg => `| \`${pkg.name}\` | ${pkg.from} | ${pkg.to} | \`${pkg.tag}\` |`),
    '',
  ]
  appendFileSync(summaryPath, `${lines.join('\n')}\n`)
}

function prepare(root = REPO_ROOT) {
  const selection = process.env.RELEASE_PACKAGE || argValue('--package')
  const bump = process.env.RELEASE_BUMP || argValue('--bump') || 'patch'
  if (!selection) throw new Error('Set RELEASE_PACKAGE or pass --package.')
  const skipRegistry = process.argv.includes('--skip-registry')
  const plan = classifyRelease(buildPlan(root, { selection, bump }), {
    versionOnNpm: skipRegistry ? () => false : versionOnNpm,
    tagExists: tag => gitTagExists(tag, root),
  })
  const files = applyPlan(root, plan)
  const written = { ...plan, files }
  const path = writePlan(written)
  writeSummary(written)
  console.log(`Release plan written to ${path}`)
  for (const pkg of written.packages) {
    const note = pkg.skipPublish ? ' (already on npm, publish will be skipped)' : ''
    console.log(`  ${pkg.name} ${pkg.from} -> ${pkg.to} (${pkg.tag})${note}`)
  }
  if (files.length === 0) console.log('No files changed.')
  else console.log(`Updated ${files.join(', ')}`)
}

function assertNpmVersion() {
  const raw = execFileSync('npm', ['--version'], { encoding: 'utf8' }).trim()
  const [major = 0, minor = 0, patch = 0] = raw.split('.').map(Number)
  const ok = major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1)))
  if (!ok) {
    throw new Error(`npm >= 11.5.1 is required for trusted publishing. Found ${raw}.`)
  }
  console.log(`npm ${raw}`)
}

function configureNpmAuth() {
  const token = process.env.NODE_AUTH_TOKEN
  if (token) {
    console.log('npm auth: NODE_AUTH_TOKEN from the NPM_TOKEN repository secret')
    return
  }
  delete process.env.NODE_AUTH_TOKEN
  if (process.env.GITHUB_ACTIONS !== 'true') {
    console.log('npm auth: no NODE_AUTH_TOKEN. ~/.npmrc was left unchanged.')
    return
  }
  const npmrc = join(homedir(), '.npmrc')
  if (existsSync(npmrc)) {
    const next = readFileSync(npmrc, 'utf8')
      .split('\n')
      .filter(line => !line.includes('_authToken'))
      .join('\n')
    writeFileSync(npmrc, next.endsWith('\n') || next.length === 0 ? next : `${next}\n`)
  }
  console.log('npm auth: trusted publishing (OIDC). NPM_TOKEN is not set.')
}

function publish() {
  const plan = readPlan()
  const dryRun = isDryRun()
  assertNpmVersion()
  configureNpmAuth()
  if (!dryRun && !process.env.NODE_AUTH_TOKEN && !nodeSupportsTrustedPublishing(process.versions.node)) {
    throw new Error(
      `Trusted publishing requires Node >= 22.14.0. Found ${process.versions.node}.`,
    )
  }
  console.log(dryRun
    ? 'dry_run: npm publish --dry-run (nothing is uploaded, nothing is pushed)'
    : 'Publishing to npm with provenance')
  for (const pkg of plan.packages) {
    if (pkg.skipPublish) {
      console.log(`Skipping ${pkg.name}@${pkg.to}: this version is already on npm`)
      continue
    }
    const args = ['publish', '--access', 'public']
    if (dryRun) args.push('--dry-run')
    else args.push('--provenance')
    const env = { ...process.env }
    if (!env.NODE_AUTH_TOKEN) delete env.NODE_AUTH_TOKEN
    if (!dryRun) env.NPM_CONFIG_PROVENANCE = 'true'
    console.log(`\n→ npm ${args.join(' ')} (${pkg.name}@${pkg.to})`)
    execFileSync('npm', args, {
      cwd: join(REPO_ROOT, pkg.dir),
      env,
      stdio: 'inherit',
    })
  }
  console.log(dryRun ? '\nDry run finished. No packages were published.' : '\nPublish finished.')
}

function assertPushAllowed() {
  if (isDryRun()) throw new Error('Refusing to commit or push because dry_run is set.')
  if (process.env.GITHUB_ACTIONS !== 'true') {
    throw new Error('Refusing to commit or push outside GitHub Actions.')
  }
}

function commit() {
  assertPushAllowed()
  const plan = readPlan()
  if (!Array.isArray(plan.files) || plan.files.length === 0) {
    throw new Error('Release plan has no files to commit.')
  }
  for (const file of plan.files) {
    if (file.includes('..') || file.startsWith('/')) {
      throw new Error(`Refusing to commit unexpected path ${file}`)
    }
  }
  execFileSync('git', ['add', '--', ...plan.files], { cwd: REPO_ROOT, stdio: 'inherit' })
  const subject = plan.packages.length === 1
    ? `chore(release): ${plan.packages[0].tag}`
    : `chore(release): ${plan.bump} ${plan.packages.map(pkg => pkg.tag).join(', ')}`
  const body = plan.packages.map(pkg => `${pkg.name} ${pkg.from} -> ${pkg.to}`).join('\n')
  execFileSync('git', ['commit', '-m', subject, '-m', body], { cwd: REPO_ROOT, stdio: 'inherit' })
  for (const pkg of plan.packages) {
    if (pkg.skipTag) {
      console.log(`Keeping existing tag ${pkg.tag}`)
      continue
    }
    execFileSync('git', ['tag', '-a', pkg.tag, '-m', pkg.tag], { cwd: REPO_ROOT, stdio: 'inherit' })
  }
}

function push() {
  assertPushAllowed()
  const plan = readPlan()
  const token = process.env.GITHUB_TOKEN
  const repo = process.env.GITHUB_REPOSITORY
  if (!token) throw new Error('GITHUB_TOKEN is required to push. It is not written into git config.')
  if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    throw new Error('GITHUB_REPOSITORY must be owner/name.')
  }
  const remote = `https://github.com/${repo}.git`
  const args = ['-c', `http.extraheader=AUTHORIZATION: bearer ${token}`]
  execFileSync('git', [...args, 'push', remote, 'HEAD:master'], { cwd: REPO_ROOT, stdio: 'inherit' })
  const tagRefs = plan.packages.filter(pkg => !pkg.skipTag).map(pkg => `refs/tags/${pkg.tag}`)
  if (tagRefs.length > 0) {
    execFileSync('git', [...args, 'push', remote, ...tagRefs], { cwd: REPO_ROOT, stdio: 'inherit' })
  }
}

function previousPackageTag(tag) {
  const prefix = tag.slice(0, tag.lastIndexOf('@') + 1)
  const listed = execFileSync('git', ['tag', '-l', `${prefix}*`, '--sort=-v:refname'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).trim()
  if (!listed) return null
  return listed.split('\n').map(line => line.trim()).find(line => line && line !== tag) || null
}

function releases() {
  assertPushAllowed()
  const plan = readPlan()
  const repo = process.env.GITHUB_REPOSITORY
  if (!repo) throw new Error('GITHUB_REPOSITORY is not set.')
  for (const pkg of plan.packages) {
    try {
      execFileSync('gh', ['release', 'view', pkg.tag, '--repo', repo], { stdio: 'ignore' })
      console.log(`GitHub Release ${pkg.tag} already exists`)
      continue
    } catch {
      // create it below
    }
    const args = [
      'release', 'create', pkg.tag,
      '--repo', repo,
      '--target', 'master',
      '--title', pkg.tag,
      '--generate-notes',
    ]
    const previous = previousPackageTag(pkg.tag)
    if (previous) args.push('--notes-start-tag', previous)
    console.log(`Creating GitHub Release ${pkg.tag}`)
    execFileSync('gh', args, { cwd: REPO_ROOT, stdio: 'inherit' })
  }
}

function argValue(flag) {
  const index = process.argv.indexOf(flag)
  if (index === -1) return ''
  return process.argv[index + 1] || ''
}

function main() {
  const command = process.argv[2]
  if (command === 'prepare') prepare()
  else if (command === 'publish') publish()
  else if (command === 'commit') commit()
  else if (command === 'push') push()
  else if (command === 'releases') releases()
  else {
    throw new Error('Usage: node scripts/ci-release.mjs <prepare|publish|commit|push|releases>')
  }
}

const invokedDirectly = process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1]

if (invokedDirectly) {
  try {
    main()
  } catch (err) {
    console.error(err instanceof Error ? err.message : err)
    process.exit(1)
  }
}
