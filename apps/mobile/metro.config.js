const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')

// Monorepo root
const projectRoot = __dirname
const workspaceRoot = path.resolve(projectRoot, '../..')

const config = getDefaultConfig(projectRoot)

// Watch all files in the monorepo
config.watchFolders = [workspaceRoot]

// Resolve modules from the mobile app first, then the workspace root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
]

// Ensure the resolver finds symlinked packages from pnpm
config.resolver.disableHierarchicalLookup = false

module.exports = config
