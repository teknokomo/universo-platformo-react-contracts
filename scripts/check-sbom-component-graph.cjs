const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')
const { assertSbomComponentGraphMatches } = require('./sbomComponentGraph.cjs')

const sbomPath = path.resolve(__dirname, '../sbom.cdx.json')
const current = JSON.parse(fs.readFileSync(sbomPath, 'utf8'))
const committed = JSON.parse(execFileSync('git', ['show', 'HEAD:sbom.cdx.json'], { encoding: 'utf8' }))

assertSbomComponentGraphMatches(current, committed)
process.stdout.write('SBOM component graph matches HEAD\n')
