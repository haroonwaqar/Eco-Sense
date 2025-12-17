/**
 * Python command detector utility
 * Tries multiple Python commands to find an available one
 */

import { execSync } from 'child_process';

/**
 * Try to find an available Python command
 * @returns {Promise<string|null>} Python command or null if not found
 */
export async function findPythonCommand() {
  // List of Python commands to try (in order of preference)
  const pythonCommands = [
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

  return null;
}

/**
 * Synchronous version for immediate use
 * @returns {string|null} Python command or null if not found
 */
export function findPythonCommandSync() {
  const pythonCommands = [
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

  return null;
}

