const { ESLint } = require('eslint')

async function removeIgnoredFiles(files) {
  const eslint = new ESLint()
  const ignored = await Promise.all(files.map((f) => eslint.isPathIgnored(f)))
  return files.filter((_, i) => !ignored[i])
}

module.exports = {
  '**/*.{ts,tsx}': async (files) => {
    const lintable = await removeIgnoredFiles(files)
    const cmds = []
    if (lintable.length > 0) {
      cmds.push(`pnpm exec eslint --fix --max-warnings 0 ${lintable.join(' ')}`)
    }
    cmds.push(`pnpm exec prettier --write ${files.join(' ')}`)
    return cmds
  },
  '**/*.{json,md,yaml,yml,css}': ['pnpm exec prettier --write'],
}
