import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIST_DIR = 'dist'
const FORBIDDEN_MARKER = 'larder-dev-sign-in'

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? listFiles(path) : [path]
  })
}

if (!existsSync(DIST_DIR)) {
  console.error(`${DIST_DIR}/ is missing; run the build first`)
  process.exit(1)
}

const leaking = listFiles(DIST_DIR).filter((file) => readFileSync(file, 'utf8').includes(FORBIDDEN_MARKER))
if (leaking.length > 0) {
  console.error(`Dev-only sign-in code found in the production bundle:\n${leaking.join('\n')}`)
  process.exit(1)
}
console.log('dist/ is free of dev-only sign-in code')
