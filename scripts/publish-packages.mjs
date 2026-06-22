#!/usr/bin/env node
/**
 * Build and publish Herald packages to npm.
 */

import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const allowPrerelease = process.argv.includes('--allow-prerelease')

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' })
}

const coreVersion = JSON.parse(
  readFileSync('packages/core/package.json', 'utf-8'),
).version

if (!allowPrerelease && coreVersion.includes('-')) {
  console.error('Refusing to publish prerelease version without --allow-prerelease')
  process.exit(1)
}

console.log(`Publishing @herald/core@${coreVersion} and @herald/react@${coreVersion}...`)

run('npm run build -w @herald/core -w @herald/react')
run('npm publish -w @herald/core -w @herald/react --access public')

console.log('✅ Published to npm')
