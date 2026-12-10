#!/usr/bin/env node
/**
 * Pack every publishable package and run publint + @arethetypeswrong/cli.
 * Does not publish.
 */
import { execSync } from 'node:child_process'
import { readFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const packages = JSON.parse(readFileSync(join(root, 'scripts/publishable-packages.json'), 'utf8'))

const bin = join(root, 'node_modules/.bin')

function run(cmd, cwd) {
  execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, PATH: `${bin}:${process.env.PATH ?? ''}` } })
}

const packed = []
for (const pkg of packages) {
  const dir = join(root, pkg.dir)
  console.log(`\n→ pack ${pkg.name}`)
  const out = execSync('npm pack --json --pack-destination .', { cwd: dir, encoding: 'utf8' })
  const info = JSON.parse(out)[0]
  console.log(`  ${info.filename}  ${info.size} bytes`)
  packed.push({ ...pkg, filename: info.filename, size: info.size })
  rmSync(join(dir, info.filename), { force: true })
  run(`publint ${dir}`, root)
  // Svelte components are ESM for bundlers. Node's native resolver cannot load `.svelte`
  // files, so the CJS-to-ESM and internal `.svelte` resolution notes are expected.
  const svelte =
    pkg.name === '@techystuff/herald-svelte'
      ? ' --profile esm-only --ignore-rules cjs-resolves-to-esm internal-resolution-error'
      : ''
  run(`attw --pack ${dir}${svelte}`, root)
}

console.log('\nPack summary:')
for (const pkg of packed) {
  console.log(`${pkg.name}\t${pkg.size}\t${pkg.filename}`)
}
