import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

test('missing Supabase configuration warning points to Netlify build scope', () => {
  const component = readFileSync(resolve('src/components/AccountAccess.jsx'), 'utf8');
  assert.match(component, /variables d’environnement Netlify/);
  assert.match(component, /scope Builds/);
  assert.doesNotMatch(component, /dans GitHub Actions/);
});
