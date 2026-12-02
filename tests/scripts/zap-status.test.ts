import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import zapStatus from '../../.github/scripts/zap-status.cjs';

function reportWith(alerts: Array<{ pluginid: string; riskcode: string }>) {
  return JSON.stringify({ site: [{ alerts }] });
}

function githubWith(existingComment = false) {
  return {
    rest: {
      issues: {
        listComments: vi.fn().mockResolvedValue({
          data: existingComment ? [{ id: 7, body: '<!-- owasp-zap-status-comment -->' }] : [],
        }),
        createComment: vi.fn(),
        updateComment: vi.fn(),
      },
    },
  };
}

const context = {
  repo: { owner: 'owner', repo: 'repo' },
  issue: { number: 1 },
  serverUrl: 'https://github.com',
  runId: 42,
};

describe('zap status reporter', () => {
  let dir: string;
  let rulesPath: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'zap-'));
    rulesPath = join(dir, 'rules.tsv');
    writeFileSync(rulesPath, '10055\tIGNORE\tinline styles\n10049\tIGNORE\tcache\n');
  });

  it('ignores rules listed in rules.tsv when counting alerts', async () => {
    const reportPath = join(dir, 'report.json');
    writeFileSync(
      reportPath,
      reportWith([
        { pluginid: '10055', riskcode: '2' },
        { pluginid: '10049', riskcode: '0' },
      ])
    );
    const github = githubWith();
    const core = { setFailed: vi.fn(), warning: vi.fn() };

    await zapStatus({ github, context, core, phase: 'finished', reportPath, rulesPath });

    expect(core.setFailed).not.toHaveBeenCalled();
    expect(github.rest.issues.createComment).toHaveBeenCalledWith(
      expect.objectContaining({ body: expect.stringContaining('**Status:** ✅ Passed') })
    );
  });

  it('fails the job on Medium alerts and updates the sticky comment', async () => {
    const reportPath = join(dir, 'report.json');
    writeFileSync(
      reportPath,
      reportWith([{ pluginid: '10020', riskcode: '2' }])
    );
    const github = githubWith(true);
    const core = { setFailed: vi.fn(), warning: vi.fn() };

    await zapStatus({ github, context, core, phase: 'finished', reportPath, rulesPath });

    expect(core.setFailed).toHaveBeenCalledWith(expect.stringContaining('1 Medium'));
    expect(github.rest.issues.updateComment).toHaveBeenCalledWith(
      expect.objectContaining({ comment_id: 7 })
    );
    expect(github.rest.issues.createComment).not.toHaveBeenCalled();
  });

  it('fails when the report is missing', async () => {
    const github = githubWith();
    const core = { setFailed: vi.fn(), warning: vi.fn() };

    await zapStatus({
      github,
      context,
      core,
      phase: 'finished',
      reportPath: join(dir, 'missing.json'),
      rulesPath,
    });

    expect(core.setFailed).toHaveBeenCalled();
  });
});
