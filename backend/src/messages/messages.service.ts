import { Injectable } from '@nestjs/common';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs';

const execAsync = promisify(exec);

@Injectable()
export class MessagesService {
  // Find project root by looking for whatsapp_group_creator.py
  private readonly projectRoot = (() => {
    let currentDir = __dirname;
    for (let i = 0; i < 5; i++) {
      const testPath = path.join(currentDir, 'whatsapp_group_creator.py');
      if (fs.existsSync(testPath)) {
        return currentDir;
      }
      currentDir = path.resolve(path.join(currentDir, '..'));
    }
    return path.resolve(path.join(__dirname, '../../../'));
  })();

  async getGroupMessages(
    groupId: string,
    limit?: number,
    includeMedia: boolean = true,
  ): Promise<any> {
    try {
      // Create a temporary Python script file
      const tempScriptPath = path.join(this.projectRoot, 'temp_get_messages.py');
      const projectRootAbs = this.projectRoot.replace(/\\/g, '/');

      // Convert JavaScript boolean to Python boolean
      const pythonIncludeMedia = includeMedia ? 'True' : 'False'
      const pythonLimit = limit !== undefined ? limit.toString() : 'None'
      
      const scriptContent = `
import sys
import os

# Add project root to Python path
project_root = ${JSON.stringify(projectRootAbs)}
if project_root not in sys.path:
    sys.path.insert(0, project_root)

# Change to project root directory
os.chdir(project_root)

from whatsapp_group_messages import get_group_messages
import json

result = get_group_messages(
    group_id=${JSON.stringify(groupId)},
    session_name="my_session",
    limit=${pythonLimit},
    include_media=${pythonIncludeMedia}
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

      // Execute Python script
      let stdout = '';
      let stderr = '';

      try {
        const result = await Promise.race([
          execAsync(`python3.11 "${tempScriptPath}"`, {
            cwd: this.projectRoot,
            env,
            maxBuffer: 10 * 1024 * 1024,
          }),
          new Promise<{ stdout: string; stderr: string }>((_, reject) =>
            setTimeout(
              () =>
                reject(
                  new Error(
                    'Timeout: Python script took too long (5 minutes)',
                  ),
                ),
              300000,
            ),
          ),
        ]);
        stdout = result.stdout;
        stderr = result.stderr;
      } catch (execError: any) {
        if (execError.message?.includes('Timeout')) {
          throw execError;
        }
        stdout = execError.stdout || '';
        stderr = execError.stderr || execError.message || '';
      }

      // Clean up temp file
      if (fs.existsSync(tempScriptPath)) {
        fs.unlinkSync(tempScriptPath);
      }

      // Parse output
      const lines = stdout.trim().split('\n');
      let jsonLine = '';

      for (let i = lines.length - 1; i >= 0; i--) {
        const trimmed = lines[i].trim();
        if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
          jsonLine = trimmed;
          break;
        }
      }

      if (!jsonLine) {
        const errorMsg = stderr || stdout;
        throw new Error(
          `No JSON output found from Python script. Output: ${errorMsg.substring(0, 500)}`,
        );
      }

      const result = JSON.parse(jsonLine);
      return result;
    } catch (error: any) {
      console.error('Error getting group messages:', error);
      return {
        success: false,
        error: error.message || String(error),
        messages: [],
      };
    }
  }

  async analyzeMessages(
    groupId: string,
    analysisType: string = 'summary',
  ): Promise<any> {
    try {
      // Create a temporary Python script file
      const tempScriptPath = path.join(this.projectRoot, 'temp_analyze_messages.py');
      const projectRootAbs = this.projectRoot.replace(/\\/g, '/');

      const scriptContent = `
import sys
import os

# Add project root to Python path
project_root = ${JSON.stringify(projectRootAbs)}
if project_root not in sys.path:
    sys.path.insert(0, project_root)

# Change to project root directory
os.chdir(project_root)

from whatsapp_group_messages import analyze_group_messages
import json

result = analyze_group_messages(
    group_id=${JSON.stringify(groupId)},
    session_name="my_session",
    analysis_type=${JSON.stringify(analysisType)}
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

      // Execute Python script
      let stdout = '';
      let stderr = '';

      try {
        const result = await Promise.race([
          execAsync(`python3.11 "${tempScriptPath}"`, {
            cwd: this.projectRoot,
            env,
            maxBuffer: 10 * 1024 * 1024,
          }),
          new Promise<{ stdout: string; stderr: string }>((_, reject) =>
            setTimeout(
              () =>
                reject(
                  new Error(
                    'Timeout: Analysis script took too long (5 minutes)',
                  ),
                ),
              300000,
            ),
          ),
        ]);
        stdout = result.stdout;
        stderr = result.stderr;
      } catch (execError: any) {
        if (execError.message?.includes('Timeout')) {
          throw execError;
        }
        stdout = execError.stdout || '';
        stderr = execError.stderr || execError.message || '';
      }

      // Clean up temp file
      if (fs.existsSync(tempScriptPath)) {
        fs.unlinkSync(tempScriptPath);
      }

      // Parse output
      const lines = stdout.trim().split('\n');
      let jsonLine = '';

      for (let i = lines.length - 1; i >= 0; i--) {
        const trimmed = lines[i].trim();
        if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
          jsonLine = trimmed;
          break;
        }
      }

      if (!jsonLine) {
        const errorMsg = stderr || stdout;
        throw new Error(
          `No JSON output found from Python script. Output: ${errorMsg.substring(0, 500)}`,
        );
      }

      const result = JSON.parse(jsonLine);
      return result;
    } catch (error: any) {
      console.error('Error analyzing messages:', error);
      return {
        success: false,
        error: error.message || String(error),
        analysis: null,
      };
    }
  }
}

