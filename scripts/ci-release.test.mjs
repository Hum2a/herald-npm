import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'

import {
  RELEASE_PACKAGES,
  applyPlan,
  buildPlan,
  classifyRelease,
  nodeSupportsTrustedPublishing,
  bumpVersion,
  rangeForPublished,
  rangeSatisfies,
  selectReleasePackages,
  tagFor,
} from './ci-release.mjs'

test('bumpVersion increments each semver component', () => {
  assert.equal(bumpVersion('0.0.6', 'patch'), '0.0.7')
  assert.equal(bumpVersion('0.0.6', 'minor'), '0.1.0')
  assert.equal(bumpVersion('0.0.6', 'major'), '1.0.0')
  assert.equal(bumpVersion('0.1.0', 'patch'), '0.1.1')
  assert.equal(bumpVersion('1.2.3', 'minor'), '1.3.0')
})

test('bumpVersion rejects prerelease and unknown bumps', () => {
  assert.throws(() => bumpVersion('0.1.0-beta.1', 'patch'), /stable version/)
  assert.throws(() => bumpVersion('0.1.0', 'pre'), /Unknown bump/)
})

test('selectReleasePackages keeps dependency order and rejects unknown names', () => {
  assert.deepEqual(selectReleasePackages('all').map(pkg => pkg.name), RELEASE_PACKAGES.map(pkg => pkg.name))
  assert.equal(selectReleasePackages('all')[0].name, '@techystuff/herald-core')
  assert.deepEqual(
    selectReleasePackages('@techystuff/herald-react').map(pkg => pkg.name),
    ['@techystuff/herald-react'],
  )
  assert.throws(() => selectReleasePackages('@techystuff/herald-vue'), /Unknown package/)
})

test('tagFor uses the unscoped package name', () => {
  assert.equal(tagFor('@techystuff/herald-core', '0.1.1'), 'herald-core@0.1.1')
  assert.equal(tagFor('@techystuff/herald-adapter-github', '0.2.0'), 'herald-adapter-github@0.2.0')
})

test('rangeSatisfies follows caret, tilde, exact, and star ranges', () => {
  assert.equal(rangeSatisfies('^0.1.0', '0.1.1'), true)
  assert.equal(rangeSatisfies('^0.1.0', '0.2.0'), false)
  assert.equal(rangeSatisfies('^0.0.6', '0.0.6'), true)
  assert.equal(rangeSatisfies('^0.0.6', '0.0.7'), false)
  assert.equal(rangeSatisfies('^1.2.3', '1.9.0'), true)
  assert.equal(rangeSatisfies('^1.2.3', '2.0.0'), false)
  assert.equal(rangeSatisfies('~1.2.3', '1.2.9'), true)
  assert.equal(rangeSatisfies('~1.2.3', '1.3.0'), false)
  assert.equal(rangeSatisfies('0.1.0', '0.1.0'), true)
  assert.equal(rangeSatisfies('0.1.0', '0.1.1'), false)
  assert.equal(rangeSatisfies('*', '9.0.0'), true)
  assert.equal(rangeSatisfies('>=0.1.0 <1.0.0', '0.9.0'), true)
  assert.equal(rangeSatisfies('>=0.1.0 <1.0.0', '1.0.0'), false)
  assert.equal(rangeSatisfies('workspace:^0.1.0', '2.0.0'), true)
})

test('rangeForPublished rewrites only ranges that exclude the new version', () => {
  assert.equal(rangeForPublished('^0.1.0', '0.1.1'), '^0.1.0')
  assert.equal(rangeForPublished('^0.1.0', '0.2.0'), '^0.2.0')
  assert.equal(rangeForPublished('^0.1.0', '1.0.0'), '^1.0.0')
  assert.equal(rangeForPublished('*', '1.0.0'), '*')
})

test('classifyRelease skips versions already on npm so a later failure can be retried', () => {
  const plan = {
    packages: [
      { name: '@techystuff/herald-core', to: '0.1.1', tag: 'herald-core@0.1.1' },
      { name: '@techystuff/herald-react', to: '0.0.7', tag: 'herald-react@0.0.7' },
    ],
  }
  const result = classifyRelease(plan, {
    versionOnNpm: (name, version) => name.endsWith('core') && version === '0.1.1',
    tagExists: () => false,
  })
  assert.equal(result.packages[0].skipPublish, true)
  assert.equal(result.packages[0].skipTag, false)
  assert.equal(result.packages[1].skipPublish, false)
  assert.equal(result.packages[1].skipTag, false)
})

test('classifyRelease rejects a tag whose version is not on npm', () => {
  const plan = {
    packages: [
      { name: '@techystuff/herald-react', to: '0.0.7', tag: 'herald-react@0.0.7' },
    ],
  }
  assert.throws(
    () => classifyRelease(plan, {
      versionOnNpm: () => false,
      tagExists: () => true,
    }),
    /herald-react@0.0.7 already exists/,
  )
})

test('classifyRelease stops when every selected release is already complete', () => {
  const plan = {
    packages: [
      { name: '@techystuff/herald-core', to: '0.1.1', tag: 'herald-core@0.1.1' },
    ],
  }
  assert.throws(
    () => classifyRelease(plan, {
      versionOnNpm: () => true,
      tagExists: () => true,
    }),
    /already on npm and herald-core@0.1.1 already exists/,
  )
})

test('nodeSupportsTrustedPublishing requires Node 22.14 or newer', () => {
  assert.equal(nodeSupportsTrustedPublishing('22.13.1'), false)
  assert.equal(nodeSupportsTrustedPublishing('22.14.0'), true)
  assert.equal(nodeSupportsTrustedPublishing('20.19.0'), false)
  assert.equal(nodeSupportsTrustedPublishing('24.1.0'), true)
})

function writeJson(path, data) {
  writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`)
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'herald-release-'))
  mkdirSync(join(root, 'packages/core'), { recursive: true })
  mkdirSync(join(root, 'packages/react'), { recursive: true })
  mkdirSync(join(root, 'packages/vue'), { recursive: true })
  mkdirSync(join(root, 'packages/adapters/json'), { recursive: true })
  mkdirSync(join(root, 'packages/adapters/rss'), { recursive: true })
  mkdirSync(join(root, 'packages/adapters/github-releases'), { recursive: true })
  writeJson(join(root, 'package.json'), {
    name: 'herald',
    private: true,
    dependencies: { '@techystuff/herald-core': '^0.1.0', '@techystuff/herald-react': '^0.1.0' },
  })
  writeJson(join(root, 'packages/core/package.json'), {
    name: '@techystuff/herald-core',
    version: '0.1.0',
  })
  writeJson(join(root, 'packages/react/package.json'), {
    name: '@techystuff/herald-react',
    version: '0.0.6',
    dependencies: { '@techystuff/herald-core': '^0.1.0' },
  })
  writeJson(join(root, 'packages/vue/package.json'), {
    name: '@techystuff/herald-vue',
    version: '0.1.0',
    dependencies: { '@techystuff/herald-core': '^0.1.0' },
  })
  for (const [dir, name] of [
    ['json', '@techystuff/herald-adapter-json'],
    ['rss', '@techystuff/herald-adapter-rss'],
    ['github-releases', '@techystuff/herald-adapter-github'],
  ]) {
    writeJson(join(root, 'packages/adapters', dir, 'package.json'), {
      name,
      version: '0.1.0',
      dependencies: { '@techystuff/herald-core': '^0.1.0' },
    })
  }
  writeJson(join(root, 'package-lock.json'), {
    name: 'herald',
    lockfileVersion: 3,
    requires: true,
    packages: {
      '': {
        name: 'herald',
        dependencies: {
          '@techystuff/herald-core': '^0.1.0',
          '@techystuff/herald-react': '^0.1.0',
        },
      },
      'packages/core': { name: '@techystuff/herald-core', version: '0.1.0' },
      'packages/react': {
        name: '@techystuff/herald-react',
        version: '0.0.6',
        dependencies: { '@techystuff/herald-core': '^0.1.0' },
      },
      'packages/vue': {
        name: '@techystuff/herald-vue',
        version: '0.1.0',
        dependencies: { '@techystuff/herald-core': '^0.1.0' },
      },
    },
  })
  return root
}

test('patch bump of react leaves a still-valid core range alone', () => {
  const root = fixture()
  const plan = buildPlan(root, { selection: '@techystuff/herald-react', bump: 'patch' })
  assert.deepEqual(plan.packages, [{
    name: '@techystuff/herald-react',
    dir: 'packages/react',
    from: '0.0.6',
    to: '0.0.7',
    tag: 'herald-react@0.0.7',
  }])
  applyPlan(root, plan)
  const react = JSON.parse(readFileSync(join(root, 'packages/react/package.json'), 'utf8'))
  const core = JSON.parse(readFileSync(join(root, 'packages/core/package.json'), 'utf8'))
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
  assert.equal(react.version, '0.0.7')
  assert.equal(react.dependencies['@techystuff/herald-core'], '^0.1.0')
  assert.equal(core.version, '0.1.0')
  assert.equal(lock.packages['packages/react'].version, '0.0.7')
  assert.equal(lock.packages['packages/core'].version, '0.1.0')
})

test('major bump of core rewrites ranges that no longer match, including packages that are not published', () => {
  const root = fixture()
  const plan = buildPlan(root, { selection: '@techystuff/herald-core', bump: 'major' })
  const files = applyPlan(root, plan)
  const react = JSON.parse(readFileSync(join(root, 'packages/react/package.json'), 'utf8'))
  const vue = JSON.parse(readFileSync(join(root, 'packages/vue/package.json'), 'utf8'))
  const rootPkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'))
  assert.equal(react.version, '0.0.6')
  assert.equal(react.dependencies['@techystuff/herald-core'], '^1.0.0')
  assert.equal(vue.dependencies['@techystuff/herald-core'], '^1.0.0')
  assert.equal(rootPkg.dependencies['@techystuff/herald-core'], '^1.0.0')
  assert.equal(rootPkg.dependencies['@techystuff/herald-react'], '^0.1.0')
  assert.equal(lock.packages[''].dependencies['@techystuff/herald-core'], '^1.0.0')
  assert.equal(lock.packages['packages/core'].version, '1.0.0')
  assert.equal(lock.packages['packages/react'].dependencies['@techystuff/herald-core'], '^1.0.0')
  assert.ok(files.includes('packages/core/package.json'))
  assert.ok(files.includes('packages/vue/package.json'))
  assert.ok(files.includes('package-lock.json'))
  assert.equal(files.includes('packages/react/package.json'), true)
})

test('all patch-bumps each selected package from its own version', () => {
  const root = fixture()
  const plan = buildPlan(root, { selection: 'all', bump: 'patch' })
  assert.deepEqual(plan.packages.map(pkg => [pkg.name, pkg.to]), [
    ['@techystuff/herald-core', '0.1.1'],
    ['@techystuff/herald-adapter-json', '0.1.1'],
    ['@techystuff/herald-adapter-rss', '0.1.1'],
    ['@techystuff/herald-adapter-github', '0.1.1'],
    ['@techystuff/herald-react', '0.0.7'],
  ])
  applyPlan(root, plan)
  for (const pkg of plan.packages) {
    const packageJson = JSON.parse(readFileSync(join(root, pkg.dir, 'package.json'), 'utf8'))
    assert.equal(packageJson.version, pkg.to)
  }
  const vue = JSON.parse(readFileSync(join(root, 'packages/vue/package.json'), 'utf8'))
  assert.equal(vue.version, '0.1.0')
  assert.equal(vue.dependencies['@techystuff/herald-core'], '^0.1.0')
})
