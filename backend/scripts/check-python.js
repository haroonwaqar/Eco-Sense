/**
 * Python detection and installation check script
 * Run this to diagnose Python issues in Railway
 */

import { execSync } from 'child_process';
import { findPythonCommandSync } from '../lib/pythonDetector.js';

console.log('🔍 Python Detection Diagnostic');
console.log('============================\n');

// Check environment
console.log('Environment:');
console.log(`  Platform: ${process.platform}`);
console.log(`  Node version: ${process.version}`);
console.log(`  PATH: ${process.env.PATH?.substring(0, 100)}...\n`);

// Try to find Python
console.log('Searching for Python...');
const pythonCommand = findPythonCommandSync();

if (pythonCommand) {
  console.log(`✅ Found: ${pythonCommand}`);
  try {
    const version = execSync(`${pythonCommand} --version`, { 
      encoding: 'utf8', 
      timeout: 2000 
    });
    console.log(`   Version: ${version.trim()}`);
    
    // Check if pip is available
    try {
      const pipVersion = execSync(`${pythonCommand} -m pip --version`, { 
        encoding: 'utf8', 
        timeout: 2000 
      });
      console.log(`   pip: ${pipVersion.trim().split('\n')[0]}`);
    } catch (e) {
      console.log(`   ⚠️  pip not available`);
    }
    
    // Check Python path
    const pythonPath = execSync(`which ${pythonCommand}`, { 
      encoding: 'utf8', 
      timeout: 2000 
    });
    console.log(`   Path: ${pythonPath.trim()}`);
    
  } catch (e) {
    console.log(`   ❌ Error: ${e.message}`);
  }
} else {
  console.log('❌ Python not found!');
  console.log('\nTried commands: python3, python, python3.11, python3.10, python3.9, python3.8');
  console.log('\n💡 Solutions:');
  console.log('1. Check Railway build logs for Python installation');
  console.log('2. Verify nixpacks.toml is in root directory');
  console.log('3. Check Railway service root directory is set to root (not backend/)');
  console.log('4. Look for "Installing Python 3.9" in build logs');
}

console.log('\n============================');

