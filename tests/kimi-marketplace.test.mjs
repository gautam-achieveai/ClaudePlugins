import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(root, file), 'utf8');
const marketplace = JSON.parse(read('.kimi-plugin/marketplace.json'));
const claudeMarketplace = JSON.parse(read('.claude-plugin/marketplace.json'));

test('Kimi marketplace uses the version 2 format and covers every Claude marketplace plugin', () => {
  assert.equal(marketplace.version, '2');
  const claudeNames = claudeMarketplace.plugins.map((entry) => entry.name).sort();
  const kimiIds = marketplace.plugins.map((entry) => entry.id).sort();
  assert.deepEqual(kimiIds, claudeNames);
});

for (const claudeEntry of claudeMarketplace.plugins) {
  const id = claudeEntry.name;

  test(`Kimi entry and manifest for ${id} resolve and stay in sync with the Claude marketplace`, () => {
    const entries = marketplace.plugins.filter((entry) => entry.id === id);
    assert.equal(entries.length, 1, `${id} must appear exactly once`);
    assert.equal(path.resolve(root, '.kimi-plugin', entries[0].source), path.join(root, id));
    assert.equal(entries[0].version, claudeEntry.version);

    const manifestPath = path.join(root, id, '.kimi-plugin', 'plugin.json');
    assert.ok(existsSync(manifestPath), `${id} needs a .kimi-plugin/plugin.json manifest`);
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    assert.equal(manifest.name, id);
    assert.equal(manifest.version, claudeEntry.version);

    const claudeManifest = JSON.parse(read(path.join(id, '.claude-plugin', 'plugin.json')));
    assert.equal(manifest.version, claudeManifest.version);

    for (const field of ['skills', 'commands']) {
      const declared = manifest[field];
      if (!declared) continue;
      for (const rel of Array.isArray(declared) ? declared : [declared]) {
        assert.ok(
          existsSync(path.join(root, id, rel)),
          `${id} declares ${field} at ${rel}, which does not exist`,
        );
      }
    }
  });
}

test('Kimi umbrella plugin manifest re-exports every marketplace plugin', () => {
  // The umbrella manifest at .kimi-plugin/plugin.json makes
  // `/plugins install <repo-url>` work: without it Kimi rejects the repo with
  // "No manifest at kimi.plugin.json or .kimi-plugin/plugin.json".
  const umbrellaPath = path.join(root, '.kimi-plugin', 'plugin.json');
  assert.ok(existsSync(umbrellaPath), 'repo root needs .kimi-plugin/plugin.json so repo-URL installs work');
  const umbrella = JSON.parse(read('.kimi-plugin/plugin.json'));
  assert.equal(umbrella.version, claudeMarketplace.metadata.version);
  assert.equal(umbrella.mcpServers, undefined, 'umbrella must not duplicate the project-level .mcp.json registration');

  const skills = umbrella.skills ?? [];
  for (const entry of marketplace.plugins) {
    assert.ok(
      skills.some((rel) => rel.startsWith(`./${entry.id}/`)),
      `umbrella manifest does not re-export skills from ${entry.id}`,
    );
  }
  for (const field of ['skills', 'commands', 'agents']) {
    for (const rel of Array.isArray(umbrella[field]) ? umbrella[field] : [umbrella[field]].filter(Boolean)) {
      assert.ok(existsSync(path.join(root, rel)), `umbrella declares ${field} at ${rel}, which does not exist`);
    }
  }
  for (const hook of umbrella.hooks ?? []) {
    const hookPath = hook.command.match(/\.\/[^\s"]+/);
    assert.ok(hookPath && existsSync(path.join(root, hookPath[0])), `umbrella hook ${hook.command} does not resolve`);
  }
});

test('Kimi manifests do not duplicate existing MCP registrations or unsupported runtime fields', () => {
  for (const entry of marketplace.plugins) {
    const manifest = JSON.parse(read(path.join('.kimi-plugin', entry.source, '.kimi-plugin', 'plugin.json')));
    assert.equal(manifest.mcpServers, undefined, `${entry.id} must not duplicate the project-level .mcp.json registration`);
    for (const unsupported of ['tools', 'apps', 'inject', 'configFile']) {
      assert.equal(manifest[unsupported], undefined, `${entry.id} sets unsupported field ${unsupported}`);
    }
  }
});
