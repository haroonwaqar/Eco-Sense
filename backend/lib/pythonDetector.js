/**
 * Python command detector utility
 * Tries multiple Python commands to find an available one
 * Also checks Nixpacks-specific installation paths
 */

import { execSync } from 'child_process';
import { existsSync } from 'fs';

/**
 * Check for Python in Nixpacks installation paths
 * @returns {string|null} Full path to Python or null
 */
function findPythonInNixPaths() {
  // Common Nixpacks/Nix store paths where Python might be installed
  const nixPaths = [
    '/nix/store/*/bin/python3',
    '/usr/bin/python3',
    '/usr/local/bin/python3',
    '/opt/homebrew/bin/python3',
  ];

  // Try to find Python using which/whereis
  try {
    const whichResult = execSync('which python3 2>/dev/null || whereis -b python3 2>/dev/null || echo ""', {
      encoding: 'utf8',
      timeout: 2000,
      shell: '/bin/bash'
    }).trim();
    
    if (whichResult && whichResult !== 'python3:') {
      const path = whichResult.split(/\s+/).find(p => p.includes('python3') && !p.includes(':'));
      if (path && existsSync(path)) {
        return path;
      }
    }
  } catch (e) {
    // Ignore
  }

  return null;
}

/**
 * Try to find an available Python command
 * @returns {Promise<string|null>} Python command or null if not found
 */
export async function findPythonCommand() {
  // List of Python commands to try (in order of preference)
  const pythonCommands = [
    '/root/.nix-profile/bin/python3',
    'python3',
    'python',
    'python3.11',
    'python3.10',
    'python3.9',
    'python3.8',
  ];

  for (const cmd of pythonCommands) {
    try {
      // Try to get Python version
      const version = execSync(`${cmd} --version`, { 
        encoding: 'utf8',
        timeout: 2000,
        stdio: 'pipe'
      });
      
      // Check if version is 3.8 or higher
      const versionMatch = version.match(/Python (\d+)\.(\d+)/);
      if (versionMatch) {
        const major = parseInt(versionMatch[1], 10);
        const minor = parseInt(versionMatch[2], 10);
        
        if (major === 3 && minor >= 8) {
          console.log(`✅ Found Python: ${cmd} (${version.trim()})`);
          return cmd;
        }
      }
    } catch (error) {
      // Command not found or failed, try next one
      continue;
    }
  }

  // Try to find Python in Nixpacks paths
  const nixPath = findPythonInNixPaths();
  if (nixPath) {
    try {
      const version = execSync(`${nixPath} --version`, { 
        encoding: 'utf8',
        timeout: 2000,
        stdio: 'pipe'
      });
      console.log(`✅ Found Python in Nix path: ${nixPath} (${version.trim()})`);
      return nixPath;
    } catch (e) {
      // Path found but not executable
    }
  }

  return null;
}

/**
 * Synchronous version for immediate use
 * @returns {string|null} Python command or null if not found
 */
export function findPythonCommandSync() {
  const pythonCommands = [
    '/root/.nix-profile/bin/python3',
    'python3',
    'python',
    'python3.11',
    'python3.10',
    'python3.9',
    'python3.8',
  ];

  for (const cmd of pythonCommands) {
    try {
      const version = execSync(`${cmd} --version`, { 
        encoding: 'utf8',
        timeout: 2000,
        stdio: 'pipe'
      });
      
      const versionMatch = version.match(/Python (\d+)\.(\d+)/);
      if (versionMatch) {
        const major = parseInt(versionMatch[1], 10);
        const minor = parseInt(versionMatch[2], 10);
        
        if (major === 3 && minor >= 8) {
          return cmd;
        }
      }
    } catch (error) {
      continue;
    }
  }

  // Try to find Python in Nixpacks paths (synchronous)
  try {
    const whichResult = execSync('which python3 2>/dev/null || echo ""', {
      encoding: 'utf8',
      timeout: 2000,
      shell: '/bin/bash'
    }).trim();
    
    if (whichResult && existsSync(whichResult)) {
      try {
        const version = execSync(`${whichResult} --version`, { 
          encoding: 'utf8',
          timeout: 2000,
          stdio: 'pipe'
        });
        const versionMatch = version.match(/Python (\d+)\.(\d+)/);
        if (versionMatch) {
          const major = parseInt(versionMatch[1], 10);
          const minor = parseInt(versionMatch[2], 10);
          if (major === 3 && minor >= 8) {
            return whichResult;
          }
        }
      } catch (e) {
        // Not executable
      }
    }
  } catch (e) {
    // which command not available
  }

  return null;
}

