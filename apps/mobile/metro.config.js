const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [
  path.resolve(monorepoRoot, 'packages/core'),
  path.resolve(monorepoRoot, 'packages/api'),
  path.resolve(monorepoRoot, 'packages/ui'),
];

config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

config.resolver.extraNodeModules = {
  '@cine-hub/core': path.resolve(monorepoRoot, 'packages/core/src/index.ts'),
  '@cine-hub/api': path.resolve(monorepoRoot, 'packages/api/src/index.ts'),
  '@cine-hub/ui': path.resolve(monorepoRoot, 'packages/ui/src/index.ts'),
};

module.exports = config;
