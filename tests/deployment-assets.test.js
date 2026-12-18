import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('production HTML references existing JS and CSS under the deployment base', () => {
  const expectedBase = process.env.FITFLOW_EXPECTED_BASE || '/';
  const html = readFileSync(resolve('dist/index.html'), 'utf8');
  const paths = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map((match) => match[1]);

  assert.ok(paths.some((path) => path.endsWith('.js')), 'built HTML should reference a JS bundle');
  assert.ok(paths.some((path) => path.endsWith('.css')), 'built HTML should reference a CSS bundle');
  for (const path of paths) {
    assert.ok(path.startsWith(expectedBase), `${path} should start with ${expectedBase}`);
    const outputPath = path.slice(expectedBase.length);
    assert.ok(existsSync(resolve('dist', outputPath)), `${path} should exist in dist`);
  }
});
