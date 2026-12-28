import test from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  HEALTH_PATH,
  listIssues,
  parseIssueMeta,
  resolveIssueDependencies,
} from './issues-viewer-handler.mjs';
import { createServer, repoRoot } from './server.mjs';

async function withTempSite(t, setup) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'tutti-hq-issues-test-'));
  t.after(async () => {
    await fs.rm(root, { recursive: true, force: true });
  });
  await fs.mkdir(path.join(root, 'tools', 'issues-viewer'), { recursive: true });
  await fs.copyFile(
    path.join(repoRoot, 'tools', 'issues-viewer', 'index.html'),
    path.join(root, 'tools', 'issues-viewer', 'index.html'),
  );
  await fs.mkdir(path.join(root, 'docs', 'mocks', 'assets'), { recursive: true });
  await fs.writeFile(
    path.join(root, 'docs', 'mocks', 'assets', 'tokens.css'),
    ':root { --color-bg-canvas: #f6f3ee; }\n',
    'utf8',
  );
  if (setup) await setup(root);
  const server = createServer(root);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });
  const { port } = server.address();
  return { root, baseUrl: `http://127.0.0.1:${port}` };
}

test('empty state: missing or empty docs/issues returns empty array', async (t) => {
  const { root, baseUrl } = await withTempSite(t);
  const resMissing = await fetch(`${baseUrl}/api/issues`);
  assert.equal(resMissing.status, 200);
  const dataMissing = await resMissing.json();
  assert.deepEqual(dataMissing.issues, []);

  await fs.mkdir(path.join(root, 'docs', 'issues'), { recursive: true });
  await fs.writeFile(path.join(root, 'docs', 'issues', 'TEMPLATE.md'), '# NNN — Title\n', 'utf8');
  const resTemplateOnly = await fetch(`${baseUrl}/api/issues`);
  const dataTemplateOnly = await resTemplateOnly.json();
  assert.deepEqual(dataTemplateOnly.issues, []);
});

test('issue parsing: status, epic/slice, effort, checklist completion, and dependencies', () => {
  const epic = parseIssueMeta(
    '001-mvp-epic.md',
    [
      '# 001 — MVP Workspace Epic',
      '',
      '**Status:** Open · **Type:** Epic · **Journey:** J01 · **Effort:** 5 days',
      '',
      '- [x] [002 — Foundation](002-foundation.md)',
      '- [ ] [003 — Dashboard Grid](003-dashboard-grid.md)',
    ].join('\n'),
  );

  const completed = parseIssueMeta(
    '002-foundation.md',
    [
      '# 002 — Foundation',
      '',
      '**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days · **Depends on:** None',
      '',
      '## Definition of done',
      '- [x] 1. Requirements confirmed',
      '- [x] 2. Tests passing',
    ].join('\n'),
  );

  const inProgress = parseIssueMeta(
    '003-dashboard-grid.md',
    [
      '# 003 — Dashboard Grid',
      '',
      '**Status:** In progress · **Type:** Slice · **Journey:** J02 · **Effort:** 1.5 days · **Depends on:** #002',
      '',
      '## Dependencies',
      '- [002 — Foundation](002-foundation.md)',
      '',
      '## Definition of done',
      '- [x] 1. Grid layout implemented',
      '- [ ] 2. Resize handles verified',
      '```md',
      '- [x] ignored inside fenced block',
      '```',
    ].join('\n'),
  );

  const blocked = parseIssueMeta(
    '004-dashboard-presets.md',
    [
      '# 004 — Dashboard Presets',
      '',
      '**Status:** Open · **Type:** Slice · **Journey:** J02 · **Effort:** 1 day · **Depends on:** #003, #999',
      '',
      '- [ ] 1. Preset creation',
    ].join('\n'),
  );

  const resolved = resolveIssueDependencies([epic, completed, inProgress, blocked]);

  assert.equal(resolved[0].isTracking, true);
  assert.equal(resolved[0].status, 'open');
  assert.equal(resolved[0].checkedCount, 1);
  assert.equal(resolved[0].uncheckedCount, 1);
  assert.equal(resolved[0].totalChecks, 2);

  assert.equal(resolved[1].status, 'completed');
  assert.equal(resolved[1].isTracking, false);
  assert.equal(resolved[1].checkedCount, 2);
  assert.equal(resolved[1].uncheckedCount, 0);
  assert.deepEqual(resolved[1].dependsOn, []);
  assert.deepEqual(resolved[1].blockedBy, []);

  assert.equal(resolved[2].status, 'open');
  assert.equal(resolved[2].isInProgress, true);
  assert.equal(resolved[2].effortDays, 1.5);
  assert.equal(resolved[2].checkedCount, 1);
  assert.equal(resolved[2].uncheckedCount, 1);
  assert.deepEqual(resolved[2].dependsOn, ['002']);
  assert.deepEqual(resolved[2].blockedBy, []);
  assert.equal(resolved[2].dependencies[0].filename, '002-foundation.md');
  assert.equal(resolved[2].dependencies[0].resolved, true);

  assert.equal(resolved[3].status, 'open');
  assert.deepEqual(resolved[3].dependsOn, ['003', '999']);
  assert.deepEqual(resolved[3].blockedBy, ['003', '999']);
  assert.equal(resolved[3].dependencies[0].status, 'in-progress');
  assert.equal(resolved[3].dependencies[1].status, 'missing');
});

test('HTTP API serves viewer HTML, tokens CSS, issues list, linked docs, and enforces path containment', async (t) => {
  const { baseUrl } = await withTempSite(t, async (root) => {
    await fs.mkdir(path.join(root, 'docs', 'issues'), { recursive: true });
    await fs.mkdir(path.join(root, 'docs', 'specs'), { recursive: true });
    await fs.writeFile(path.join(root, 'docs', 'issues', 'README.md'), '# Issues\n', 'utf8');
    await fs.writeFile(path.join(root, 'docs', 'issues', 'TEMPLATE.md'), '# NNN — Title\n', 'utf8');
    await fs.writeFile(
      path.join(root, 'docs', 'issues', '001-sample.md'),
      '# 001 — Sample\n\n**Status:** Done · **Type:** Slice · **Effort:** 1 day\n\nSee [L2](../specs/L2.md).\n\n- [x] Done\n',
      'utf8',
    );
    await fs.writeFile(path.join(root, 'docs', 'specs', 'L2.md'), '# L2 Requirements\n', 'utf8');
    await fs.writeFile(path.join(root, 'SECRET.md'), 'top secret\n', 'utf8');
  });

  const htmlRes = await fetch(`${baseUrl}/`);
  assert.equal(htmlRes.status, 200);
  assert.match(htmlRes.headers.get('content-type') || '', /text\/html/);
  const html = await htmlRes.text();
  assert.match(html, /Tutti HQ Issues/);

  const cssRes = await fetch(`${baseUrl}/docs/mocks/assets/tokens.css`);
  assert.equal(cssRes.status, 200);
  assert.match(cssRes.headers.get('content-type') || '', /text\/css/);

  const healthRes = await fetch(`${baseUrl}${HEALTH_PATH}`);
  assert.equal(healthRes.status, 200);
  assert.deepEqual(await healthRes.json(), { status: 'ok', service: 'issues-viewer' });

  const issuesRes = await fetch(`${baseUrl}/api/issues`);
  assert.equal(issuesRes.status, 200);
  const { issues } = await issuesRes.json();
  assert.equal(issues.length, 2);
  assert.equal(issues[0].filename, 'README.md');
  assert.equal(issues[0].status, 'overview');
  assert.equal(issues[1].filename, '001-sample.md');
  assert.equal(issues[1].status, 'completed');
  assert.equal(issues[1].checkedCount, 1);

  const docRes = await fetch(`${baseUrl}/api/doc?path=${encodeURIComponent('../specs/L2.md')}`);
  assert.equal(docRes.status, 200);
  const doc = await docRes.json();
  assert.equal(doc.path, 'docs/specs/L2.md');
  assert.match(doc.content, /# L2 Requirements/);

  const traversalRes = await fetch(`${baseUrl}/api/doc?path=${encodeURIComponent('../../SECRET.md')}`);
  assert.equal(traversalRes.status, 400);

  const methodRes = await fetch(`${baseUrl}/api/issues`, { method: 'POST' });
  assert.equal(methodRes.status, 405);
});

test('repository docs/issues backlog parses with resolvable, acyclic dependencies (TEMPLATE excluded)', async () => {
  const issues = await listIssues(repoRoot);
  assert.ok(!issues.some((i) => i.filename === 'TEMPLATE.md'));
  const readme = issues.find((i) => i.filename === 'README.md');
  assert.equal(readme.status, 'overview');
  const numbered = issues.filter((i) => /^\d{3}-/.test(i.filename));
  assert.ok(numbered.length > 0);
  const byNumber = new Map(numbered.map((i) => [Number(i.filename.slice(0, 3)), i]));
  for (const issue of numbered) {
    const raw = await fs.readFile(path.join(repoRoot, 'docs', 'issues', issue.filename), 'utf8');
    const meta = raw.split(/\r?\n/).find((l) => l.includes('**Status:**'));
    assert.ok(meta, `${issue.filename} has a meta line`);
    assert.match(meta, /\*\*Type:\*\* (Slice|Epic)/);
    const depLine = /\*\*Depends on:\*\* ([^·\n]+)/.exec(meta);
    const deps = depLine ? [...depLine[1].matchAll(/#(\d{3})/g)].map((m) => Number(m[1])) : [];
    const self = Number(issue.filename.slice(0, 3));
    for (const d of deps) {
      assert.ok(byNumber.has(d), `${issue.filename} depends on existing #${d}`);
      assert.ok(d < self, `${issue.filename} depends only on earlier issues (acyclic)`);
    }
  }
});
