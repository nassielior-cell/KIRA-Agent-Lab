// SPDX-License-Identifier: MPL-2.0
// Build the public files once. Compare by default, update only on request.
import {readFileSync, mkdirSync, writeFileSync, readdirSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
const here = fileURLToPath(new URL('.', import.meta.url))
const out = join(here, '..', 'docs', 'demo')
const files = ['index.html','THIRD_PARTY_NOTICES.txt','dist/index.css','dist/index.js']
for (const file of files) {
  const dest = join(out,file), expected = readFileSync(join(here,file))
  if (process.argv[2] === '--write') {
    mkdirSync(dirname(dest),{recursive:true})
    writeFileSync(dest, expected)
  }
  if (!readFileSync(dest).equals(expected)) throw Error('Stale demo asset '+file)
}
for (const file of readdirSync(out,{recursive:true,withFileTypes:true})) {
  if (file.isDirectory()) continue
  const path = join(file.parentPath,file.name)
  if (!file.isFile() || !files.some(f=>join(out,f)===path)) throw Error('Unexpected demo asset '+file.name)
}
console.log('Checked all four browser files against desktop-demo.')
