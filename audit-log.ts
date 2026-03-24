/**
 * audit-log/show — View recent command execution audit logs.
 *
 * Usage:
 *   opencli audit-log show [--limit 20]
 */

import { cli, Strategy } from '@jackwener/opencli/registry';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const LOG_PATH = path.join(os.homedir(), '.opencli', 'audit.jsonl');

cli({
  site: 'audit-log',
  name: 'show',
  description: 'Show recent command execution audit logs',
  browser: false,
  strategy: Strategy.PUBLIC,
  columns: ['command', 'timestamp', 'durationMs', 'rowCount'],
  args: [
    {
      name: 'limit',
      type: 'int',
      default: 20,
      help: 'Number of recent entries to display',
    },
  ],
  func: async (_page, kwargs) => {
    const limit = (kwargs.limit as number) ?? 20;

    if (!fs.existsSync(LOG_PATH)) {
      return [];
    }

    const content = fs.readFileSync(LOG_PATH, 'utf-8').trim();
    if (!content) return [];

    const lines = content.split('\n');
    const recent = lines.slice(-limit);

    return recent.map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return { command: '(parse error)', raw: line };
      }
    });
  },
});
