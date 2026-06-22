#!/usr/bin/env node
/**
 * Sync semver strings across docs and examples after a release bump.
 * Reads VERSION_SEMVER and PREVIOUS_VERSION from the environment.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const version = process.env.VERSION_SEMVER
const previous = process.env.PREVIOUS_VERSION

if (!version) {
  console.error('VERSION_SEMVER is required')
  process.exit(1)
}

const fromVersion = previous ?? version

const files = [
  'README.md',
  'packages/core/README.md',
  'packages/react/README.md',
  'docs/DEPLOYMENT.md',
  'apps/web/src/pages/changelog.tsx',
]

function replaceVersion(content, oldVer, newVer) {
  let next = content
  next = next.replaceAll(oldVer, newVer)
  next = next.replaceAll(`/releases/${oldVer}.json`, `/releases/${newVer}.json`)
  next = next.replaceAll(`v${oldVer}`, `v${newVer}`)
  return next
}

function syncReactCoreDependency(newVer, oldVer) {
  const path = 'packages/react/package.json'
  if (!existsSync(path)) return false
  const pkg = JSON.parse(readFileSync(path, 'utf-8'))
  const next = `^${newVer}`
  const current = pkg.dependencies?.['@techystuff/herald-core']
  if (current === next) return false
  pkg.dependencies['@techystuff/herald-core'] = next
  writeFileSync(path, JSON.stringify(pkg, null, 2) + '\n')
  console.log(`  updated ${path} (@techystuff/herald-core → ${next})`)
  return true
}

function syncRootDependencies(newVer, oldVer) {
  const path = 'package.json'
  const pkg = JSON.parse(readFileSync(path, 'utf-8'))
  let changed = false
  for (const name of ['@techystuff/herald-core', '@techystuff/herald-react']) {
    const next = `^${newVer}`
    if (pkg.dependencies?.[name] && pkg.dependencies[name] !== next) {
      pkg.dependencies[name] = next
      changed = true
    }
  }
  if (changed) {
    writeFileSync(path, JSON.stringify(pkg, null, 2) + '\n')
    console.log(`  updated ${path} (herald deps → ^${newVer})`)
  }
  return changed
}

let updated = 0

if (syncReactCoreDependency(version, fromVersion)) updated++
if (syncRootDependencies(version, fromVersion)) updated++

for (const file of files) {
  if (!existsSync(file)) continue
  const original = readFileSync(file, 'utf-8')
  const next = replaceVersion(original, fromVersion, version)
  if (next !== original) {
    writeFileSync(file, next)
    console.log(`  updated ${file}`)
    updated++
  }
}

console.log(updated ? `✅ Synced version pins (${fromVersion} → ${version})` : `Version pins already at ${version}`)
