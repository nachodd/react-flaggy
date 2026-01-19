/**
 * Post-build script to fix package.json for ESM output
 */
const fs = require('fs');
const path = require('path');

const esmDir = path.join(__dirname, '../dist/esm');

// Create package.json for ESM
const esmPackage = {
  type: 'module'
};

if (fs.existsSync(esmDir)) {
  fs.writeFileSync(
    path.join(esmDir, 'package.json'),
    JSON.stringify(esmPackage, null, 2)
  );
  console.log('✓ Created package.json for ESM');
} else {
  console.log('⚠ ESM directory not found, skipping');
}
