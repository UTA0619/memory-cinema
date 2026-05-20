module.exports = {
  '**/*.{ts,tsx,js,jsx}': ['pnpm exec prettier --write'],
  '**/*.{json,md,yaml,yml,css}': ['pnpm exec prettier --write'],
}
