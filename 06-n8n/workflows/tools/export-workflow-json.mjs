/**
 * Build n8n-importable workflow JSON from get_workflow_details (detailLevel: full).
 * Usage: node export-workflow-json.mjs <path-to-mcp-json> <out-path>
 */
import fs from 'fs';

const [src, dest] = process.argv.slice(2);
if (!src || !dest) {
  console.error('Usage: node export-workflow-json.mjs <mcp-json> <out.workflow.json>');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(src, 'utf8'));
const w = raw.workflow ?? raw;

const exported = {
  name: w.name,
  nodes: w.nodes,
  connections: w.connections,
  pinData: w.pinData ?? {},
  settings: w.settings ?? {},
  meta: {
    ...(w.meta ?? {}),
    instanceId: w.id,
    exportedAt: new Date().toISOString(),
    exportSource: 'n8n-mcp get_workflow_details full',
  },
  tags: w.tags ?? [],
};

if (w.description) exported.description = w.description;

fs.writeFileSync(dest, JSON.stringify(exported, null, 2) + '\n', 'utf8');
console.log('Wrote', dest, '— nodes:', exported.nodes?.length);