import assert from 'node:assert/strict';
import {
  validateGenerationConfiguration as validateProductConfiguration,
  generationDisabledFeatures,
} from '../packages/core/dist/index.js';
const MODEL = 'gpt-6.1-sol';
export function validateEvaluationConfiguration(
  config,
  version,
  names,
  hostProfile = false,
) {
  if (!hostProfile && version !== '0.167.0-alpha.4.1')
    return validateProductConfiguration(config, version, names);
  assert.ok(
    ['0.164.0-alpha.11.1', '0.167.0-alpha.4.1', '0.173.0-alpha.4.1'].includes(
      version,
    ),
  );
  // Experimental harness-only compatibility. Product generation allowlist unchanged.
  if (version === '0.173.0-alpha.4.1') {
    assert.equal(config.features.mcp_connection_sharing, false);
    assert.equal(config.features.mcp_lazy_stdio_startup, false);
  }
  const passive = new Set([
    'api_key_cyber_access_programs',
    'api_key_model_discovery',
    'auth_elicitation',
    'mentions_v2',
    'fast_mode',
    'ultrafast_mode',
    'enable_request_compression',
    'respect_system_proxy',
    'system_proxy_fallback',
    'unbounded_connection_retries',
  ]);
  assert.equal(config.model, MODEL);
  assert.ok(config.model_catalog_json == null);
  assert.equal(config.web_search, 'disabled');
  assert.equal(config.project_doc_max_bytes, 0);
  assert.ok(
    config.notify == null ||
      (Array.isArray(config.notify) && config.notify.length === 0),
  );
  const activeHost =
    hostProfile &&
    config.features.code_mode === true &&
    config.features.code_mode_host === true;
  for (const name of generationDisabledFeatures)
    assert.equal(
      config.features[name],
      activeHost && ['code_mode', 'code_mode_host'].includes(name),
    );
  if (activeHost) {
    passive.add('code_mode');
    passive.add('code_mode_host');
  }
  const unverified = Object.entries(config.features).filter(
    ([name, value]) => value !== false && value !== null && !passive.has(name),
  );
  if (unverified.length) {
    const e = new Error('Unverified evaluation features');
    e.code = 'UNVERIFIED_EVALUATION_FEATURES';
    e.phase = 'evaluation-policy';
    e.featureNames = unverified.map(([name]) => name);
    throw e;
  }
  for (const [name, value] of Object.entries(config.mcp_servers ?? {})) {
    assert.ok(names.includes(name));
    assert.equal(value.enabled, false);
  }
  return {
    model: config.model,
    names,
    provider: config.model_provider ?? 'openai',
  };
}
