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

test('repository docs/issues backlog parses with resolvable, acyclic dependencies and 100% journey/L2/design-system coverage', async () => {
  const issues = await listIssues(repoRoot);
  assert.ok(!issues.some((i) => i.filename === 'TEMPLATE.md'));
  const readme = issues.find((i) => i.filename === 'README.md');
  assert.equal(readme.status, 'overview');
  const plan = issues.find((i) => i.filename === 'implementation-plan.md');
  assert.equal(plan.status, 'overview');

  const numbered = issues.filter((i) => /^\d{3}-/.test(i.filename));
  const epics = numbered.filter((i) => i.isTracking);
  const slices = numbered.filter((i) => !i.isTracking);
  assert.ok(epics.length > 0, 'backlog has epic containers');
  assert.ok(slices.length > 0, 'backlog has implementation slices');

  const byNum = new Map(numbered.map((i) => [i.number, i]));
  const epicNums = new Set(epics.map((e) => e.number));

  // Verify every issue's parsed dependsOn (meta + ## Dependencies) is resolvable, acyclic, and never depends on an epic.
  for (const issue of numbered) {
    assert.ok(issue.metaLine, `${issue.filename} has a metadata line`);
    assert.match(issue.metaLine, /\*\*Type:\*\* (Slice|Epic)/);
    for (const dep of issue.dependsOn) {
      assert.ok(byNum.has(dep), `${issue.filename} depends on existing #${dep}`);
      assert.ok(!epicNums.has(dep), `${issue.filename} must not depend on epic container #${dep}`);
      assert.ok(Number(dep) < Number(issue.number), `${issue.filename} depends only on earlier issues`);
    }
    for (const depObj of issue.dependencies) {
      assert.notEqual(depObj.status, 'missing', `${issue.filename} has no missing dependency #${depObj.number}`);
    }
  }

  // DFS cycle verification over full parsed dependency graph
  const state = new Map();
  const visit = (num) => {
    const s = state.get(num) || 0;
    if (s === 1) throw new Error(`Dependency cycle detected at #${num}`);
    if (s === 2) return;
    state.set(num, 1);
    for (const dep of byNum.get(num).dependsOn) visit(dep);
    state.set(num, 2);
  };
  for (const issue of numbered) visit(issue.number);

  // Verify first slice (#002) has zero blockers
  const firstSlice = byNum.get('002');
  assert.deepEqual(firstSlice.dependsOn, []);
  assert.deepEqual(firstSlice.blockedBy, []);

  // Verify 100% journey coverage from docs/journeys.md
  const journeysMd = await fs.readFile(path.join(repoRoot, 'docs', 'journeys.md'), 'utf8');
  const journeyCodes = [...journeysMd.matchAll(/^\|\s*(J\d{2})\s*—/gm)].map((m) => m[1]);
  assert.ok(journeyCodes.length >= 13, 'docs/journeys.md defines all 13 journeys');
  const coveredJourneys = new Set(slices.map((s) => s.journey).filter(Boolean));
  for (const j of journeyCodes) {
    assert.ok(coveredJourneys.has(j), `journey ${j} is covered by an implementation slice`);
  }

  // Verify 100% active L2 requirement coverage and valid anchors
  const l2Md = await fs.readFile(path.join(repoRoot, 'docs', 'specs', 'L2.md'), 'utf8');
  const l2Headings = [...l2Md.matchAll(/^## (L2-\d{3}):\s*(.+)$/gm)].map((m) => ({
    id: m[1],
    anchor: `${m[1]}-${m[2]}`.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-'),
  }));
  const validL2Anchors = new Set(l2Headings.map((h) => h.anchor));
  const coveredL2 = new Set();

  // Verify zero broken relative links across all docs/issues/*.md and full design-system coverage
  const issuesDir = path.join(repoRoot, 'docs', 'issues');
  const linkedDsFiles = new Set();
  for (const issue of issues) {
    const prose = issue.content.replace(/```[\s\S]*?```/g, '').replace(/`[^`]+`/g, '');
    for (const m of prose.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = m[1];
      if (/^https?:\/\//i.test(target) || target.startsWith('#')) continue;
      const [filePart, hash] = target.split('#');
      if (!filePart) continue;
      const resolved = path.resolve(issuesDir, filePart);
      await assert.doesNotReject(fs.stat(resolved), `${issue.filename}: broken link ${target}`);
      if (filePart.endsWith('L2.md') && hash) {
        assert.ok(validL2Anchors.has(hash), `${issue.filename}: invalid L2 anchor #${hash}`);
      }
      if (filePart.includes('design-system/')) {
        linkedDsFiles.add(path.relative(path.join(repoRoot, 'docs', 'design-system'), resolved).split(path.sep).join('/'));
      }
    }
    if (!issue.isTracking && issue.number) {
      for (const m of issue.content.matchAll(/\b(L2-\d{3})\b/g)) coveredL2.add(m[1]);
      // Every slice must require updating docs/journeys.md in its DoD and must not introduce auth screens
      assert.match(issue.content, /docs\/journeys\.md/, `${issue.filename} enforces updating docs/journeys.md`);
      assert.doesNotMatch(issue.title, /\b(sign[- ]?in|login|register|password reset|oauth)\b/i);
    }
  }
  for (const h of l2Headings) {
    assert.ok(coveredL2.has(h.id), `active requirement ${h.id} is traced in at least one slice`);
  }

  // Verify all 40 design-system components, 8 patterns, and 12 foundations are linked from slices
  for (const subdir of ['components', 'patterns', 'foundations']) {
    const entries = await fs.readdir(path.join(repoRoot, 'docs', 'design-system', subdir));
    for (const file of entries.filter((f) => f.endsWith('.html'))) {
      const rel = `${subdir}/${file}`;
      assert.ok(linkedDsFiles.has(rel), `design system ${rel} is linked from docs/issues/`);
    }
  }

  // Verify implementation-plan.md lists every slice, excludes all epics, and respects topological order
  const orderedPaths = [...plan.content.matchAll(/^\d+\.\s+(docs\/issues\/(\d{3}-[^\s]+\.md))$/gm)].map((m) => ({
    path: m[1],
    filename: m[2],
    number: m[2].slice(0, 3),
  }));
  assert.equal(orderedPaths.length, slices.length, 'implementation-plan.md lists every slice');
  const seenOrder = new Set();
  for (const entry of orderedPaths) {
    assert.ok(!epicNums.has(entry.number), `implementation-plan.md excludes epic #${entry.number}`);
    const slice = byNum.get(entry.number);
    assert.ok(slice, `plan path ${entry.path} matches an existing slice`);
    for (const dep of slice.dependsOn) {
      assert.ok(seenOrder.has(dep), `dependency #${dep} appears before #${entry.number} in implementation-plan.md`);
    }
    seenOrder.add(entry.number);
  }
});
