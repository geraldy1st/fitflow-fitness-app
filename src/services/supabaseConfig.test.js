import test from 'node:test';
import assert from 'node:assert/strict';
import { formatSupabaseConfigDiagnostic, getSupabaseConfigStatus, hasCompleteSupabaseConfig } from './supabaseConfig.js';

test('configuration status reports each missing variable independently', () => {
  assert.deepEqual(getSupabaseConfigStatus('', 'publishable-placeholder'), {
    urlPresent: false,
    publishableKeyPresent: true
  });
  assert.deepEqual(getSupabaseConfigStatus('https://project.supabase.co', ''), {
    urlPresent: true,
    publishableKeyPresent: false
  });
  assert.deepEqual(getSupabaseConfigStatus('  ', '  '), {
    urlPresent: false,
    publishableKeyPresent: false
  });
});

test('Supabase is configured only when both public variables are present', () => {
  assert.equal(hasCompleteSupabaseConfig({ urlPresent: false, publishableKeyPresent: false }), false);
  assert.equal(hasCompleteSupabaseConfig({ urlPresent: true, publishableKeyPresent: false }), false);
  assert.equal(hasCompleteSupabaseConfig({ urlPresent: false, publishableKeyPresent: true }), false);
  assert.equal(hasCompleteSupabaseConfig({ urlPresent: true, publishableKeyPresent: true }), true);
});

test('diagnostic prints only boolean presence and never includes configuration values', () => {
  const url = 'https://private-project.supabase.co';
  const key = 'publishable-secret-sentinel';
  const output = formatSupabaseConfigDiagnostic(getSupabaseConfigStatus(url, key));

  assert.equal(output, 'VITE_SUPABASE_URL present: true\nVITE_SUPABASE_PUBLISHABLE_KEY present: true');
  assert.equal(output.includes(url), false);
  assert.equal(output.includes(key), false);
});
