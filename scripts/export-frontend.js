const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const sourceDir = path.join(__dirname, '..');
const exportDir = path.join(__dirname, '..', 'frontend_export');
const zipFile = path.join(__dirname, '..', 'frontend_source.zip');

// Folders and files to include
const includes = [
  'app',
  'components',
  'hooks',
  'lib',
  'public',
  'styles',
  '.env.local',
  '.gitignore',
  'components.json',
  'next-env.d.ts',
  'next.config.mjs',
  'package.json',
  'postcss.config.mjs',
  'tailwind.config.ts', // may not exist, will check
  'tsconfig.json'
];

// Sub-paths to explicitly exclude
const excludes = [
  'app/api' // We exclude the backend APIs
];

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  
  // Check against excludes
  const relativePath = path.relative(sourceDir, src).replace(/\\/g, '/');
  if (excludes.includes(relativePath)) {
    return;
  }

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach(function(childItemName) {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

// 1. Create Export Directory
if (fs.existsSync(exportDir)) {
  fs.rmSync(exportDir, { recursive: true, force: true });
}
fs.mkdirSync(exportDir);

// 2. Copy Files
console.log('Copying frontend files...');
includes.forEach(item => {
  const src = path.join(sourceDir, item);
  const dest = path.join(exportDir, item);
  if (fs.existsSync(src)) {
    copyRecursiveSync(src, dest);
  }
});

// 3. Create Zip using PowerShell
console.log('Compressing files into frontend_source.zip...');
if (fs.existsSync(zipFile)) {
  fs.rmSync(zipFile);
}

try {
  execSync(`powershell -Command "Compress-Archive -Path '${exportDir}\\*' -DestinationPath '${zipFile}'"`);
  console.log('Zip file created successfully!');
} catch (e) {
  console.error('Error creating zip:', e.message);
}

// 4. Cleanup
console.log('Cleaning up temporary folder...');
if (fs.existsSync(exportDir)) {
  fs.rmSync(exportDir, { recursive: true, force: true });
}

console.log('Done! The file frontend_source.zip is ready.');
