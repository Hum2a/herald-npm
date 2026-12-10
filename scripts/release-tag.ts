import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CORE_PKG = join(REPO_ROOT, 'packages/core/package.json')
const REACT_PKG = join(REPO_ROOT, 'packages/react/package.json')
const CHANGELOG = join(REPO_ROOT, 'CHANGELOG.md')
interface Options {
  increment: 'major' | 'minor' | 'patch' | 'set' | null
  setTag: string | null
  name: string | null
  showCurrent: boolean
  force: boolean
  publish: boolean
  dryRun: boolean
  noPush: boolean
}

function git(args: string, opts: { ignoreError?: boolean } = {}): string {
  try {
    return execSync(`git ${args}`, {
      cwd: REPO_ROOT,
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', opts.ignoreError ? 'pipe' : 'pipe'],
    }).trim()
  } catch (err) {
    if (opts.ignoreError) return ''
    throw err
  }
}

function run(cmd: string): void {
  execSync(cmd, { cwd: REPO_ROOT, stdio: 'inherit' })
}

function showHelp(): void {
  console.log(`Usage: npm run release:tag -- [OPTIONS]
Manage release tags with semantic versioning for Herald packages.

Updates every publishable Herald package to the same version, syncs doc pins,
updates CHANGELOG.md (stable releases), creates git tags, and optionally
publishes to npm. Publish order is core, adapters, then framework packages.

Options:
  --major           Increment major version (vX.0.0)
  --minor           Increment minor version (v0.X.0)
  --patch           Increment patch version (v0.0.X) (default when using release:patch)
  --name NAME       Append prerelease suffix (e.g. beta → v1.0.0-beta)
  --set-tag TAG     Set specific tag (vX.Y.Z or vX.Y.Z-name)
  --current         Show current release tag and package version
  --force           Force tag on a commit that already has a tag
  --publish         Build and publish every package in scripts/publishable-packages.json
  --dry-run         Preview without writing, committing, tagging, or publishing
  --no-push         Commit and tag locally but do not push to origin
  --help            Show this help message

Examples:
  npm run release:current
  npm run release:patch
  npm run release:minor
  npm run release:major
  npm run release:tag -- --set-tag v1.2.3
  npm run release:package
  npm run release:package:dry

npm shortcuts:
  release:patch / release:minor / release:major
  release:package       patch bump + publish
  release:package:dry   dry-run patch + publish`)
}

function parseArgs(argv: string[]): Options {
  const opts: Options = {
    increment: null,
    setTag: null,
    name: null,
    showCurrent: false,
    force: false,
    publish: false,
    dryRun: false,
    noPush: false,
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!
    switch (arg) {
      case '--major':
      case '--minor':
      case '--patch':
        if (opts.increment && opts.increment !== 'set') {
          throw new Error('Cannot combine --major, --minor, --patch, or --set-tag')
        }
        opts.increment = arg.slice(2) as Options['increment']
        break
      case '--name':
        opts.name = argv[++i] ?? ''
        if (!opts.name) throw new Error('--name requires a value')
        break
      case '--set-tag': {
        const tag = argv[++i]
        if (!tag) throw new Error('--set-tag requires a value')
        if (!/^v[0-9]+\.[0-9]+\.[0-9]+(-[a-zA-Z0-9-]+)?$/.test(tag)) {
          throw new Error('Tag must be vX.Y.Z or vX.Y.Z-NAME')
        }
        opts.setTag = tag
        opts.increment = 'set'
        break
      }
      case '--current':
        opts.showCurrent = true
        break
      case '--force':
        opts.force = true
        break
      case '--publish':
        opts.publish = true
        break
      case '--dry-run':
        opts.dryRun = true
        break
      case '--no-push':
        opts.noPush = true
        break
      case '--help':
      case '-h':
        showHelp()
        process.exit(0)
        break
      default:
        throw new Error(`Unknown option: ${arg}`)
    }
  }

  if (opts.showCurrent && (opts.increment || opts.name || opts.force || opts.publish)) {
    throw new Error('Cannot combine --current with other options')
  }

  return opts
}

function readCoreVersion(): string {
  return (JSON.parse(readFileSync(CORE_PKG, 'utf-8')) as { version: string }).version
}

function writePackageVersion(path: string, version: string): void {
  const pkg = JSON.parse(readFileSync(path, 'utf-8')) as { version: string }
  pkg.version = version
  writeFileSync(path, JSON.stringify(pkg, null, 2) + '\n')
}

function bumpPackageVersions(version: string): void {
  const packages = JSON.parse(readFileSync(join(REPO_ROOT, 'scripts/publishable-packages.json'), 'utf8')) as Array<{ dir: string }>
  for (const pkg of packages) {
    writePackageVersion(join(REPO_ROOT, pkg.dir, 'package.json'), version)
  }
}

function getLatestTag(): string | null {
  git('fetch --tags --force', { ignoreError: true })
  const local = git('tag -l "v*" --sort=-version:refname', { ignoreError: true })
    .split('\n')
    .filter(Boolean)[0]
  if (local) return local

  const remote = git('ls-remote --tags --refs origin "v*"', { ignoreError: true })
  const lines = remote.split('\n').filter(Boolean)
  if (lines.length === 0) return null
  const tags = lines
    .map(line => line.split('\t').pop()?.replace('refs/tags/', '') ?? '')
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
  return tags[0] ?? null
}

function parseTagVersion(tag: string): { major: number; minor: number; patch: number } {
  const clean = tag.replace(/^v/, '').split('-')[0]!
  const [major = '0', minor = '0', patch = '0'] = clean.split('.')
  return { major: Number(major), minor: Number(minor), patch: Number(patch) }
}

function incrementVersion(
  latestTag: string,
  increment: 'major' | 'minor' | 'patch',
): string {
  const { major, minor, patch } = parseTagVersion(latestTag)
  switch (increment) {
    case 'major':
      return `v${major + 1}.0.0`
    case 'minor':
      return `v${major}.${minor + 1}.0`
    case 'patch':
      return `v${major}.${minor}.${patch + 1}`
  }
}

function tagToSemver(tag: string): string {
  return tag.replace(/^v/, '')
}

function sanitizeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9-]/g, '-').replace(/-+/g, '-')
}

function getRepoUrl(): string {
  const remote = git('remote get-url origin', { ignoreError: true }) || 'https://github.com/Hum2a/herald-npm.git'
  return remote
    .replace(/\.git$/, '')
    .replace(/^git@github.com:/, 'https://github.com/')
    .replace(/^https:\/\/github.com\//, 'https://github.com/')
}

function updateChangelogCompareLinks(newTag: string, previousTag: string): void {
  if (!existsSync(CHANGELOG)) return
  const repoUrl = getRepoUrl()
  let content = readFileSync(CHANGELOG, 'utf-8')
  const version = tagToSemver(newTag).replace(/-.*$/, '')
  const unreleased = `[Unreleased]: ${repoUrl}/compare/${newTag}...HEAD`
  const releaseLink = `[${version}]: ${repoUrl}/compare/${previousTag}...${newTag}`

  if (/\[Unreleased\]:/.test(content)) {
    content = content.replace(/\[Unreleased\]:[^\n]*/, unreleased)
  } else {
    content += `\n\n${unreleased}\n`
  }

  if (!new RegExp(`\\[${version.replace(/\./g, '\\.')}\\]:`).test(content)) {
    content += `${releaseLink}\n`
  }

  writeFileSync(CHANGELOG, content)
}

function deleteExistingTag(tag: string, dryRun: boolean): void {
  const remote = git(`ls-remote origin refs/tags/${tag}`, { ignoreError: true })
  const local = git(`tag -l ${tag}`, { ignoreError: true })

  if (!remote && !local) return

  console.log(`Tag ${tag} already exists — replacing`)
  if (dryRun) return

  if (remote) {
    git(`push --delete origin ${tag}`, { ignoreError: true })
  }
  if (local) {
    git(`tag -d ${tag}`, { ignoreError: true })
  }
}

function stageReleaseFiles(): void {
  const files = [
    CHANGELOG,
    CORE_PKG,
    REACT_PKG,
    'packages/vue/package.json',
    'packages/svelte/package.json',
    'packages/adapters/json/package.json',
    'packages/adapters/github-releases/package.json',
    'packages/adapters/rss/package.json',
    'packages/adapters/atom/package.json',
    'package.json',
    'README.md',
    'packages/core/README.md',
    'packages/react/README.md',
    'apps/web/src/pages/changelog.tsx',
    'docs/DEPLOYMENT.md',
    join(REPO_ROOT, 'packages/core/src/releases'),
  ]

  for (const file of files) {
    if (existsSync(file)) git(`add "${file.replace(/\\/g, '/')}"`, { ignoreError: true })
  }

  git('add packages/core/src/releases/*.json', { ignoreError: true })
}

function hasStagedChanges(): boolean {
  try {
    execSync('git diff --cached --quiet', { cwd: REPO_ROOT, stdio: 'pipe' })
    return false
  } catch {
    return true
  }
}

function showCurrent(): void {
  const latestTag = getLatestTag()
  const currentCommit = git('rev-parse HEAD')
  const pkgVersion = readCoreVersion()

  if (!latestTag) {
    console.log('No release tags found')
    console.log(`package.json version (@techystuff/herald-core): ${pkgVersion}`)
    return
  }

  const tagCommit = git(`rev-list -n 1 ${latestTag}`, { ignoreError: true })
  console.log(`Latest release tag: ${latestTag}`)
  console.log(`Tag points to commit: ${tagCommit || '(unknown)'}`)
  console.log(`Current commit:       ${currentCommit}`)
  console.log(`@techystuff/herald-core version: ${pkgVersion}`)
  console.log(tagCommit === currentCommit ? 'Status: Current commit is tagged' : 'Status: Current commit is not tagged')
}

function main(): void {
  const opts = parseArgs(process.argv.slice(2))

  if (opts.showCurrent) {
    showCurrent()
    return
  }

  if (!opts.increment) {
    console.error('Error: specify --major, --minor, --patch, or --set-tag')
    console.error('Use: npm run release:patch | release:minor | release:major')
    process.exit(1)
  }

  let latestTag = getLatestTag()
  let newTag: string

  if (opts.increment === 'set') {
    newTag = opts.setTag!
    console.log(`Setting tag directly to: ${newTag}`)
  } else {
    if (!latestTag) {
      const pkgVersion = readCoreVersion()
      latestTag = pkgVersion && pkgVersion !== '0.0.0' ? `v${pkgVersion}` : 'v0.0.0'
      console.log(`No git tags found. Baseline: ${latestTag}`)
    } else {
      console.log(`Current release tag: ${latestTag}`)
    }

    newTag = incrementVersion(latestTag, opts.increment)
    console.log(`Version bump: ${opts.increment} (${latestTag} → ${newTag})`)

    if (opts.name) {
      newTag = `${newTag}-${sanitizeName(opts.name)}`
    }
  }

  const versionSemver = tagToSemver(newTag)
  const previousTag = latestTag ?? 'v0.0.0'

  if (opts.dryRun) {
    console.log('\nDry run — would release:')
    console.log(`  Tag:              ${newTag}`)
    console.log(`  Package versions: ${versionSemver}`)
    console.log(`  Publish npm:      ${opts.publish}`)
    console.log(`  Update CHANGELOG: ${!opts.name}`)
    console.log(`  Push to origin:   ${!opts.noPush}`)
    return
  }

  const currentCommit = git('rev-parse HEAD')
  if (latestTag && !opts.force) {
    const tagCommit = git(`rev-list -n 1 ${latestTag}`, { ignoreError: true })
    if (tagCommit === currentCommit) {
      console.error(`Error: Current commit is already tagged as ${latestTag}`)
      console.error('Use --force to create another tag on this commit')
      process.exit(1)
    }
  }

  deleteExistingTag(newTag, false)

  console.log(`Updating package versions to ${versionSemver}...`)
  bumpPackageVersions(versionSemver)

  process.env.VERSION_SEMVER = versionSemver
  process.env.PREVIOUS_VERSION = tagToSemver(previousTag)
  run('node scripts/sync-version-pins.mjs')

  const stableRelease = !opts.name
  if (stableRelease) {
    console.log('Updating CHANGELOG.md...')
    run('npm run script:generate-changelog')
    updateChangelogCompareLinks(newTag, previousTag)
    console.log('Generating release JSON...')
    run('npm run script:draft-update-messages')
  }

  stageReleaseFiles()

  if (hasStagedChanges()) {
    const msg = stableRelease
      ? `chore(release): bump version to ${versionSemver} for ${newTag}`
      : `chore(release): prerelease ${newTag}`
    console.log('Committing release files...')
    git(`commit -m "${msg}"`)
  } else {
    console.log('No file changes to commit')
  }

  console.log(`Creating tag: ${newTag}`)
  git(`tag -a ${newTag} -m "Release ${newTag}"`)

  if (!opts.noPush) {
    console.log('Pushing commit and tag...')
    git('push origin HEAD', { ignoreError: true })
    git(`push origin ${newTag}`)
  } else {
    console.log('Skipping push (--no-push)')
  }

  const repoSlug = getRepoUrl().replace('https://github.com/', '')
  console.log(`\n✅ Release tag created: ${newTag}`)
  console.log(`   https://github.com/${repoSlug}/releases/tag/${newTag}`)

  if (opts.publish) {
    console.log('\nPublishing packages to npm...')
    run(`node scripts/publish-packages.mjs${opts.name ? ' --allow-prerelease' : ''}`)
  }
}

try {
  main()
} catch (err) {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
}
