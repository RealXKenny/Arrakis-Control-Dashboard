import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

type Step = {
  name?: string;
  ['timeout-minutes']?: number;
  uses?: string;
  run?: string;
  if?: string;
  env?: Record<string, string>;
  with?: Record<string, unknown>;
};
type Job = {
  permissions?: Record<string, string>;
  needs?: string | string[];
  steps?: Step[];
  ['timeout-minutes']?: number;
};
type Workflow = {
  on: Record<string, unknown> | string[];
  permissions?: Record<string, string>;
  jobs: Record<string, Job>;
};

const directory = path.resolve('.github/workflows');
const workflows = fs
  .readdirSync(directory)
  .filter((file) => file.endsWith('.yml'))
  .map((file) => ({ file, text: fs.readFileSync(path.join(directory, file), 'utf8') }))
  .map(({ file, text }) => ({ file, text, workflow: load(text) as Workflow }));

describe('GitHub Actions workflows', () => {
  it('cache Playwright browsers and stop a stuck browser install within 10 minutes (#111)', () => {
    let installs = 0;
    for (const { file, workflow } of workflows)
      for (const [name, job] of Object.entries(workflow.jobs)) {
        const steps = job.steps ?? [];
        steps.forEach((step, index) => {
          if (!/playwright"? install\b/.test(step.run ?? '')) return;
          installs++;
          const where = `${file} ${name} ${step.name ?? index}`;
          expect(step['timeout-minutes'], where).toBeLessThanOrEqual(10);
          const cached = steps
            .slice(0, index)
            .some(
              (earlier) =>
                /^actions\/cache(\/restore)?@/.test(earlier.uses ?? '') &&
                /ms-playwright/.test(String(earlier.with?.path ?? '')),
            );
          expect(cached, `${where} restores ~/.cache/ms-playwright first`).toBe(true);
        });
      }
    expect(installs).toBeGreaterThanOrEqual(2);
  });

  it('parse as valid YAML with at least one job each', () => {
    expect(workflows.length).toBeGreaterThanOrEqual(2);
    for (const { file, workflow } of workflows) expect(Object.keys(workflow.jobs).length, file).toBeGreaterThan(0);
  });

  it('pin every third-party action to a full commit SHA', () => {
    for (const { file, workflow } of workflows)
      for (const job of Object.values(workflow.jobs))
        for (const step of job.steps ?? [])
          if (step.uses) expect(step.uses, file).toMatch(/^[\w.-]+\/[\w.-]+(?:\/[\w.-]+)*@[0-9a-f]{40}( |$)/);
  });

  it('default to read-only token permissions and grant write only to the release, branch cleanup and visual reference jobs', () => {
    for (const { file, workflow } of workflows) {
      expect(workflow.permissions, `${file} top-level permissions`).toEqual({ contents: 'read' });
      for (const [name, job] of Object.entries(workflow.jobs)) {
        const granted = Object.entries(job.permissions ?? {}).filter(([, level]) => level !== 'read');
        if (granted.length && file === 'visual-checks.yml') {
          // Pushing checked reference pictures (#118) needs contents: write and nothing else. The job must never run
          // pull request code: no checkout, no npm, only the downloaded PNG files.
          expect(name).toBe('publish');
          expect(granted).toEqual([['contents', 'write']]);
          const steps = job.steps ?? [];
          expect(steps.some((step) => step.uses?.startsWith('actions/checkout'))).toBe(false);
          expect(steps.some((step) => /\bnpm\b|\bnpx\b|\bnode\b/.test(step.run ?? ''))).toBe(false);
          continue;
        }
        if (granted.length && file === 'branch-cleanup.yml') {
          // Deleting a merged release branch needs contents: write and nothing else.
          expect(name).toBe('clean');
          expect(granted).toEqual([['contents', 'write']]);
          continue;
        }
        if (granted.length) {
          expect(file).toBe('release.yml');
          expect(name).toBe('publish');
          // contents: write publishes the release; id-token and attestations sign its build provenance.
          expect(granted).toEqual([
            ['contents', 'write'],
            ['id-token', 'write'],
            ['attestations', 'write'],
          ]);
        }
      }
    }
  });

  it('never use privileged triggers that run untrusted pull-request code with secrets', () => {
    for (const { file, text } of workflows) {
      expect(text, file).not.toMatch(/pull_request_target/);
      expect(text, file).not.toMatch(/secrets\./);
    }
  });

  it('keep untrusted event data out of shell scripts (it is passed through env instead)', () => {
    const risky = /\$\{\{\s*github\.(event\.(pull_request|head_commit|issue|comment|review)|head_ref)[^}]*\}\}/;
    for (const { file, workflow } of workflows)
      for (const job of Object.values(workflow.jobs))
        for (const step of job.steps ?? []) expect(step.run ?? '', file).not.toMatch(risky);
  });

  it('only releases from a successful CI run of a push to main in this repository', () => {
    const release = workflows.find(({ file }) => file === 'release.yml')!;
    const condition = String((release.workflow.jobs.validate as unknown as { if: string }).if);
    for (const part of [
      "workflow_run.conclusion == 'success'",
      "workflow_run.event == 'push'",
      "workflow_run.head_branch == 'main'",
      'head_repository.full_name == github.repository',
    ])
      expect(condition).toContain(part);
  });

  it('starts the release workflow only for CI runs on main', () => {
    const release = workflows.find(({ file }) => file === 'release.yml')!;
    const trigger = (release.workflow.on as Record<string, { branches?: string[] }>).workflow_run;
    expect(trigger.branches).toEqual(['main']);
  });

  it('builds and validates release assets before granting publish permission', () => {
    const release = workflows.find(({ file }) => file === 'release.yml')!;
    const validate = release.workflow.jobs.validate;
    const publish = release.workflow.jobs.publish;
    expect(release.text).toContain("lock_version=$(node -p \"require('./package-lock.json').packages[''].version\")");
    expect(validate.steps?.some((step) => step.uses?.startsWith('actions/upload-artifact@'))).toBe(true);
    expect(release.text).toContain('retention-days: 1');
    expect(publish.steps?.some((step) => step.uses?.startsWith('actions/download-artifact@'))).toBe(true);
    expect(publish.steps?.some((step) => step.run?.includes('gh release create'))).toBe(true);
    // Publish has no checkout, so gh must be told which repository to release.
    expect(publish.steps?.some((step) => step.run?.includes('--repo "$GITHUB_REPOSITORY"'))).toBe(true);
    expect(publish.steps?.some((step) => step.run?.includes('build-pterodactyl-egg.mjs'))).toBe(false);
    expect(publish.permissions).toEqual({ contents: 'write', 'id-token': 'write', attestations: 'write' });
  });

  it('checks out trusted main before selecting a release commit verified to belong to main', () => {
    const release = workflows.find(({ file }) => file === 'release.yml')!;
    const steps = release.workflow.jobs.validate.steps!;
    const checkout = steps.find((step) => step.uses?.startsWith('actions/checkout@'))!;
    expect(checkout.with?.ref).toBe('main');
    const guard = steps.find((step) => step.run?.includes('git merge-base --is-ancestor'))!.run!;
    expect(guard.indexOf('git checkout --detach "$HEAD_SHA"')).toBeGreaterThan(
      guard.indexOf('git merge-base --is-ancestor "$HEAD_SHA" refs/remotes/origin/main'),
    );
    expect(steps.findIndex((step) => step.run?.includes('git merge-base --is-ancestor'))).toBeLessThan(
      steps.findIndex((step) => step.run?.includes("require('./package.json')")),
    );
  });

  it('publishes a checksum alongside the archive that the installer verifies', () => {
    const release = workflows.find(({ file }) => file === 'release.yml')!.text;
    expect(release).toMatch(/sha256sum "\$name" > "\$name\.sha256"/);
    expect(release).toContain('git archive --format=tar.gz --prefix=arrakis-control-dashboard/');
    expect(release).toMatch(/gh release create "\$RELEASE_TAG" "\$EGG_FILE" "\$ARCHIVE_FILE" "\$ARCHIVE_FILE\.sha256"/);
  });

  it('runs the Redis integration suites on a digest-pinned Redis 7.4, bounds their runtime and gates on the cluster', () => {
    const ci = workflows.find(({ file }) => file === 'ci.yml')!;
    const cluster = workflows.find(({ file }) => file === 'redis-cluster.yml')!;
    const pinned = /redis:7\.4-alpine@sha256:[a-f0-9]{64}/;
    expect(ci.text).toMatch(pinned);
    expect(cluster.text).toMatch(pinned);
    expect(ci.text).not.toMatch(/redis:7\.4-alpine(?!@sha256)/);
    const standalone = ci.workflow.jobs['redis-integration'];
    expect(standalone['timeout-minutes']).toBeLessThanOrEqual(30);
    expect(standalone.steps?.some((step) => step.run === 'npm run test:integration')).toBe(true);
    for (const job of [ci.workflow.jobs['redis-cluster'], cluster.workflow.jobs.integration]) {
      expect(job['timeout-minutes']).toBeLessThanOrEqual(30);
      expect(JSON.stringify(job)).toContain('scripts/maintenance/start-test-redis-cluster.sh');
      const run = job.steps?.find((step) => step.run?.includes('npm run test:integration'));
      expect(run?.env).toHaveProperty('TEST_REDIS_CLUSTER_NODES');
    }
    const script = fs.readFileSync('scripts/maintenance/start-test-redis-cluster.sh', 'utf8');
    expect(script).toContain('pull-test-redis-image.sh');
    // The step that pulls must also start the container, so it names the local tag itself. A $GITHUB_ENV export
    // would only reach later steps (that mistake left the variable unbound on the first CI run of 09f128e).
    const startRedis = standalone.steps?.find((step) => step.run?.includes('pull-test-redis-image.sh'))?.run ?? '';
    expect(startRedis).toContain('LOCAL_TAG="$local_image" bash scripts/maintenance/pull-test-redis-image.sh');
    expect(startRedis).toMatch(/docker run -d --name redis [^\n]*"\$local_image"/);
    // Fallback mirrors are addressed by the pinned digest only, never by a tag, so they cannot change the image.
    const pull = fs.readFileSync('scripts/maintenance/pull-test-redis-image.sh', 'utf8');
    expect(pull).toContain('"mirror.gcr.io/library/redis@$digest"');
    expect(pull).toContain('"public.ecr.aws/docker/library/redis@$digest"');
    expect(pull).not.toMatch(/redis:[0-9]/);
    expect(script).toContain('--cluster-replicas 1');
    expect(script).toContain('cluster_slots_ok:16384');
    expect(JSON.stringify(ci.workflow.jobs.required)).toContain('redis-cluster');
    expect(cluster.workflow.on).toHaveProperty('schedule');
    expect(cluster.workflow.on).toHaveProperty('workflow_dispatch');
  });

  it('keeps Dependabot watching both workflows and npm dependencies', () => {
    const config = load(fs.readFileSync(path.resolve('.github/dependabot.yml'), 'utf8')) as {
      updates: Array<{ 'package-ecosystem': string }>;
    };
    expect(config.updates.map((update) => update['package-ecosystem']).sort()).toEqual(['github-actions', 'npm']);
  });
});
