import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs';

const execAsync = promisify(exec);

@Injectable()
export class GroupsService {
  // Find project root by looking for whatsapp_group_creator.py
  // This is more reliable than counting directory levels
  private readonly projectRoot = (() => {
    let currentDir = __dirname;
    // Go up from backend/dist/groups or backend/src/groups
    for (let i = 0; i < 5; i++) {
      const testPath = path.join(currentDir, 'whatsapp_group_creator.py');
      if (fs.existsSync(testPath)) {
        return currentDir;
      }
      currentDir = path.resolve(path.join(currentDir, '..'));
    }
    // Fallback: go up 3 levels from backend/dist/groups
    return path.resolve(path.join(__dirname, '../../../'));
  })();

  async checkConnectionStatus(): Promise<any> {
    try {
      // Check for session directory
      const sessionPath = path.join(this.projectRoot, '.wppconnect-session-my_session');
      const sessionExists = fs.existsSync(sessionPath);
      
      // Also check if there are any session files (more reliable check)
      let hasSessionFiles = false;
      if (sessionExists) {
        try {
          const files = fs.readdirSync(sessionPath);
          hasSessionFiles = files.length > 0;
        } catch {
          hasSessionFiles = false;
        }
      }
      
      const isConnected = sessionExists && hasSessionFiles;
      
      return {
        sessionExists: isConnected,
        isFirstTime: !isConnected,
        message: isConnected 
          ? 'Session found. You should be able to create groups.'
          : 'No session found. First group creation will require QR code scan.',
      };
    } catch (error: any) {
      return {
        sessionExists: false,
        isFirstTime: true,
        error: error.message,
        message: 'Unable to check connection status.',
      };
    }
  }

  async createGroup(name: string, participants: string[]): Promise<any> {
    try {
      // Debug: Log the project root to verify it's correct
      console.log('Project root:', this.projectRoot);
      console.log('WhatsApp creator exists:', fs.existsSync(path.join(this.projectRoot, 'whatsapp_group_creator.py')));
      
      // Create a temporary Python script file in the project root
      const tempScriptPath = path.join(this.projectRoot, 'temp_create_group.py');
      
      // Get the absolute path to the project root for Python imports
      // Normalize path separators for cross-platform compatibility
      const projectRootAbs = this.projectRoot.replace(/\\/g, '/');
      
      const scriptContent = `
import sys
import os

# Add project root to Python path
project_root = ${JSON.stringify(projectRootAbs)}
if project_root not in sys.path:
    sys.path.insert(0, project_root)

# Change to project root directory so imports work
os.chdir(project_root)

from whatsapp_group_creator import create_whatsapp_group
import json

result = create_whatsapp_group(
    group_name=${JSON.stringify(name)},
    participants=${JSON.stringify(participants)},
    session_name="my_session"
)
print(json.dumps(result))
sys.stdout.flush()
`;

      fs.writeFileSync(tempScriptPath, scriptContent);

      // Set SSL environment variables
      const env = {
        ...process.env,
        SSL_CERT_FILE: process.env.SSL_CERT_FILE || '',
        REQUESTS_CA_BUNDLE: process.env.REQUESTS_CA_BUNDLE || '',
        PYTHONUNBUFFERED: '1',
      };

      // Set timeout to 5 minutes (300000ms) for QR code scanning
      // Execute Python script with timeout
      let stdout = '';
      let stderr = '';
      
      try {
        const result = await Promise.race([
          execAsync(
            `python3.11 "${tempScriptPath}"`,
            {
              cwd: this.projectRoot,
              env,
              maxBuffer: 10 * 1024 * 1024, // 10MB buffer
            },
          ),
          new Promise<{ stdout: string; stderr: string }>((_, reject) =>
            setTimeout(() => reject(new Error('Timeout: Python script took too long. Please ensure WhatsApp Web is connected.')), 300000)
          ),
        ]);
        stdout = result.stdout;
        stderr = result.stderr;
      } catch (execError: any) {
        // If it's our timeout error, throw it
        if (execError.message?.includes('Timeout')) {
          throw execError;
        }
        // Otherwise, capture stdout/stderr from the error
        stdout = execError.stdout || '';
        stderr = execError.stderr || execError.message || '';
      }

      // Clean up temp file
      if (fs.existsSync(tempScriptPath)) {
        fs.unlinkSync(tempScriptPath);
      }

      // Parse output (may contain INFO logs before JSON)
      const lines = stdout.trim().split('\n');
      let jsonLine = '';
      
      // Find the JSON line (should be the last line or contain '{')
      for (let i = lines.length - 1; i >= 0; i--) {
        const trimmed = lines[i].trim();
        if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
          jsonLine = trimmed;
          break;
        }
      }

      if (!jsonLine) {
        // Try to find JSON in any line
        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
            jsonLine = trimmed;
            break;
          }
        }
      }

      if (!jsonLine) {
        // If no JSON found, check if there's an error in stderr or stdout
        const errorMsg = (stderr || stdout || '').trim();
        const errorPreview = errorMsg.substring(0, 1000);
        
        // Check for common error patterns
        if (errorMsg.includes('QRCode') || errorMsg.includes('QR') || errorMsg.includes('Failed to read')) {
          throw new Error('QR code scan required. A browser window should open - please scan the QR code with WhatsApp on your phone. This is required for first-time setup.');
        }
        if (errorMsg.includes('CONNECTED') || errorMsg.includes('waitForLogin') || errorMsg.includes('OPENING')) {
          throw new Error('WhatsApp connection timeout. The script is waiting for QR code scan. Please scan the QR code in the browser window that opened.');
        }
        if (errorMsg.includes('Timeout')) {
          throw new Error('Operation timed out after 5 minutes. Please ensure WhatsApp Web is connected and try again.');
        }
        
        // Log the actual output for debugging
        console.error('Python script output (no JSON found):', {
          stdout: stdout.substring(0, 500),
          stderr: stderr.substring(0, 500),
        });
        
        throw new Error(`No JSON output found from Python script. The script may still be waiting for QR code scan. Last output: ${errorPreview}`);
      }

      const result = JSON.parse(jsonLine);
      
      // Log for debugging
      console.log('Parsed Python result:', JSON.stringify(result, null, 2));
      
      // Ensure group_id is properly set
      if (result.success && !result.group_id && result.raw_result) {
        // Try to extract group_id from raw_result if it's a string
        const rawStr = typeof result.raw_result === 'string' ? result.raw_result : JSON.stringify(result.raw_result);
        // Look for group ID patterns in the raw result
        const idMatch = rawStr.match(/g\.us\.\w+|120363\d+|group_id["\s:=]+([\w-]+)/i);
        if (idMatch) {
          result.group_id = idMatch[1] || idMatch[0];
        }
      }
      
      return result;
    } catch (error: any) {
      console.error('Error creating group:', error);
      const errorMessage = error.message || String(error);
      
      // Check if it's a timeout error
      if (errorMessage.includes('Timeout')) {
        return {
          success: false,
          error: 'Operation timed out. Please ensure WhatsApp Web is connected and QR code is scanned.',
          message: 'Group creation timed out. Make sure you are logged into WhatsApp Web.',
          group_id: null,
        };
      }
      
      return {
        success: false,
        error: errorMessage,
        message: 'Failed to create group',
        group_id: null,
      };
    }
  }

  async createMultipleGroups(
    groups: Array<{ name: string; participants: string[] }>,
  ): Promise<any> {
    const results: Array<{
      group: string;
      success: boolean;
      group_id?: string | null;
      message: string;
      error?: string;
    }> = [];
    let successful = 0;
    let failed = 0;

    for (const group of groups) {
      const result = await this.createGroup(group.name, group.participants);
      results.push({
        group: group.name,
        success: result.success,
        group_id: result.group_id || null,
        message: result.message || '',
        error: result.error || null,
      });

      if (result.success) {
        successful++;
      } else {
        failed++;
      }

      // Small delay between groups
      if (groups.indexOf(group) < groups.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }

    return {
      total: groups.length,
      successful,
      failed,
      results,
    };
  }
}
