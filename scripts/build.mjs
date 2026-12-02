import { execFileSync } from 'node:child_process'
import { readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const dist = new URL('dist/', root)
const tsc = fileURLToPath(new URL('node_modules/typescript/bin/tsc', root))

await rm(dist, { recursive: true, force: true })

for (const config of ['tsconfig.cjs.json', 'tsconfig.esm.json', 'tsconfig.types.json']) {
  execFileSync(process.execPath, [tsc, '-p', config], { cwd: fileURLToPath(root), stdio: 'inherit' })
}

const relativeImportPattern = /(\bfrom\s*|\bimport\s*\()(['"])(\.{1,2}\/[^'"]+)\.js\2/g

const renameEsmOutputs = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  for (const entry of entries) {
    const path = new URL(entry.name, directory)
    if (entry.isDirectory()) {
      await renameEsmOutputs(new URL(`${entry.name}/`, directory))
      continue
    }
    if (!entry.isFile() || !entry.name.endsWith('.js')) continue

    const source = await readFile(path, 'utf8')
    const output = source.replace(
      relativeImportPattern,
      (_match, keyword, quote, specifier) => `${keyword}${quote}${specifier}.mjs${quote}`
    )
    const outputPath = new URL(`${entry.name.slice(0, -3)}.mjs`, directory)
    await writeFile(outputPath, output, 'utf8')
    await rm(path)
  }
}

await renameEsmOutputs(new URL('esm/', dist))
