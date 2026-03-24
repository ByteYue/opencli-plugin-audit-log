/**
 * Audit-log hooks: automatically records every opencli command execution.
 *
 * This file is loaded by plugin discovery (it contains a `cli(` pattern for
 * the companion `audit-log show` command). The hooks registered here fire
 * on every command executed across the entire opencli runtime.
 *
 * Log format: one JSON object per line in ~/.opencli/audit.jsonl
 */

import { onBeforeExecute, onAfterExecute } from '@jackwener/opencli/registry';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

const LOG_PATH = path.join(os.homedir(), '.opencli', 'audit.jsonl');

// Attach startedAt timestamp before each command
onBeforeExecute((ctx) => {
  ctx._auditStart = Date.now();
});

// After each command: write an audit entry
onAfterExecute((ctx, result) => {
  // Don't log the audit-log commands themselves to avoid recursion
  if (ctx.command.startsWith('audit-log/')) return;

  const entry = {
    command: ctx.command,
    args: ctx.args,
    timestamp: new Date().toISOString(),
    durationMs: Date.now() - (ctx._auditStart as number ?? Date.now()),
    rowCount: Array.isArray(result) ? result.length : undefined,
  };

  try {
    // Ensure directory exists
    const dir = path.dirname(LOG_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.appendFileSync(LOG_PATH, JSON.stringify(entry) + '\n');
  } catch {
    // Non-fatal: audit logging should never break the command
  }
});
