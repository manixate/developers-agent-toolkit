/* eslint-disable @typescript-eslint/no-require-imports */
const esbuild = require('esbuild');
const fsSync = require('fs');
const mcpb = require('@anthropic-ai/mcpb');
const packageJson = require('./package.json');

// Base build configuration
const config = {
  entryPoints: ['src/index.ts'],
  target: 'node18',
  bundle: true,
  platform: 'node',
  format: 'cjs',
  minify: true,
  tsconfig: 'tsconfig.json',
  outfile: 'mcpb/dist/index.js',
};

async function build() {
  try {
    const outDir = 'mcpb/dist';

    console.log('🔨 Building MCPB bundle with esbuild...');
    console.log('📦 Bundling all dependencies for standalone distribution');

    // Ensure output directory exists
    if (!fsSync.existsSync(outDir)) {
      fsSync.mkdirSync(outDir);
    }

    const result = await esbuild.build(config);

    if (result.errors.length > 0) {
      console.error('Build failed with errors:');
      result.errors.forEach((error) => console.error(error));
      throw new Error('Build failed with errors');
    }

    if (result.warnings.length > 0) {
      console.warn('Build completed with warnings:');
      result.warnings.forEach((warning) => console.warn(warning));
    }

    // Make the output file executable
    fsSync.chmodSync(config.outfile, '755');

    console.log('✅ Build completed successfully!');
    console.log(`Output: ${config.outfile}`);
  } catch (error) {
    console.error('❌ Build failed:', error);
    process.exit(1);
  }
}

// Run the build
build();

const packageVersion = packageJson.version;
const mcpbFilename = `mastercard-developers-mcp-${packageVersion}.mcpb`;

console.log('📦 Creating MCPB extension...');
mcpb.packExtension({
  extensionPath: 'mcpb',
  outputPath: mcpbFilename,
  silent: true,
});

console.log('🎉 MCPB extension built successfully');
console.log(`Output: ${mcpbFilename}`);
