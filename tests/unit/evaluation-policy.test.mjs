import test from 'node:test';
import assert from 'node:assert/strict';
import { validateEvaluationConfiguration } from '../../scripts/evaluation-policy.mjs';
import {
  generationDisabledFeatures,
  validateGenerationConfiguration,
} from '../../packages/core/dist/index.js';
const config = () => ({
  model: 'gpt-6.1-sol',
  web_search: 'disabled',
  project_doc_max_bytes: 0,
  notify: [],
  mcp_servers: {},
  features: {
    ...Object.fromEntries(generationDisabledFeatures.map((n) => [n, false])),
    mcp_connection_sharing: false,
    mcp_lazy_stdio_startup: false,
  },
});
test('experimental new CLI policy requires disabled connection options and rejects unknown execution capabilities', () => {
  assert.equal(
    validateEvaluationConfiguration(config(), '0.173.0-alpha.4.1', [], true)
      .model,
    'gpt-6.1-sol',
  );
  for (const name of [
    'mcp_connection_sharing',
    'mcp_lazy_stdio_startup',
    'new_execution_feature',
    'shell_tool',
  ]) {
    const c = config();
    c.features[name] = true;
    assert.throws(() =>
      validateEvaluationConfiguration(c, '0.173.0-alpha.4.1', [], true),
    );
  }
  for (const name of ['mcp_connection_sharing', 'mcp_lazy_stdio_startup']) {
    const c = config();
    delete c.features[name];
    assert.throws(() =>
      validateEvaluationConfiguration(c, '0.173.0-alpha.4.1', [], true),
    );
  }
  for (const version of ['0.174.0-alpha.1', 'unknown'])
    assert.throws(() =>
      validateEvaluationConfiguration(config(), version, [], true),
    );
  assert.throws(
    () => validateGenerationConfiguration(config(), '0.173.0-alpha.4.1', []),
    'Experimental verification must not admit new production versions',
  );
  const c = config();
  c.mcp_servers.unexpected = { enabled: true };
  assert.throws(() =>
    validateEvaluationConfiguration(c, '0.173.0-alpha.4.1', [], true),
  );
});
