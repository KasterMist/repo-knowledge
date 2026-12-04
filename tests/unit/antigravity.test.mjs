import test from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import {
  collectAntigravityProcess,
  runAntigravityTurn,
  validateAntigravityPlugins,
} from '../../packages/core/dist/index.js';
const event = (extra = {}) => ({
  event: 'result',
  result: {
    status: 'SUCCESS',
    num_turns: 2,
    usage: { total_tokens: 200 },
    structured_output: { title: '中文结果' },
    response: 'two concatenated objects: {}{}',
    ...extra,
  },
});
const run = (script, extra = {}) =>
  collectAntigravityProcess({
    command: process.execPath,
    args: ['-e', script],
    cwd: tmpdir(),
    timeoutMs: 4000,
    ...extra,
  });
const emits = (value) =>
  `process.stdout.write(${JSON.stringify(JSON.stringify(value) + '\n')});`;

test('Antigravity permits pure skill metadata and refuses executable or unknown plugin components', () => {
  validateAntigravityPlugins([
    { name: 'skills', enabled: true, skills: ['one'] },
  ]);
  validateAntigravityPlugins([{ enabled: false, hooks: ['not loaded'] }]);
  for (const entry of [
    { enabled: true, hooks: ['run'] },
    { enabled: true, mcpServers: ['remote'] },
    { enabled: true, agents: ['worker'] },
    { enabled: true, rules: ['always'] },
    { enabled: true, hooks: {} },
    { enabled: true, newExecutableComponent: [] },
  ])
    assert.throws(() => validateAntigravityPlugins([entry]));
});

test('Antigravity uses official structured output, decodes split UTF-8 and streams large prompts via stdin', async () => {
  const text = JSON.stringify(event()) + '\n';
  const result = await run(
    `process.stdin.resume();process.stdin.on('end',()=>{for(const byte of Buffer.from(${JSON.stringify(text)}))process.stdout.write(Buffer.from([byte]));});`,
    { input: 'x'.repeat(128 * 1024) },
  );
  assert.deepEqual(result, {
    output: { title: '中文结果' },
    observedTurns: 2,
    observedTokens: 200,
  });
});
test('Antigravity rejects tool events, duplicate results, malformed streams and usage excess', async () => {
  for (const [script, code] of [
    [
      emits({
        event: 'step_update',
        step_update: {
          step_type: 'tool',
          state: 'ACTIVE',
          tool_name: 'run_command',
        },
      }) + 'setInterval(()=>{},1000);',
      'ANTIGRAVITY_UNEXPECTED_TOOL',
    ],
    [emits(event()) + emits(event()), 'ANTIGRAVITY_DUPLICATE_RESULT'],
    ['console.log("not json");', 'ANTIGRAVITY_INVALID_STREAM'],
    [emits(event({ num_turns: 3 })), 'ANTIGRAVITY_USAGE_LIMIT'],
    [
      emits(event({ usage: { total_tokens: 40001 } })),
      'ANTIGRAVITY_USAGE_LIMIT',
    ],
    [emits(event({ structured_output: null })), 'ANTIGRAVITY_INVALID_OUTPUT'],
    [
      'process.stdout.write("x".repeat(3*1024*1024));',
      'ANTIGRAVITY_OUTPUT_LIMIT',
    ],
  ])
    await assert.rejects(run(script), (e) => e.code === code);
});
test('Antigravity timeout and cancellation terminate a real child; diagnostics do not leak provider text', async () => {
  await assert.rejects(
    run('setInterval(()=>{},1000);', { timeoutMs: 100 }),
    (e) => e.code === 'ANTIGRAVITY_TIMEOUT',
  );
  const controller = new globalThis.AbortController();
  const pending = run('setInterval(()=>{},1000);', {
    signal: controller.signal,
  });
  controller.abort();
  await assert.rejects(pending, (e) => e.code === 'GENERATION_CANCELLED');
  await assert.rejects(
    run('console.error("secret-provider-config");process.exit(1);'),
    (e) =>
      e.code === 'ANTIGRAVITY_TURN_FAILED' &&
      !e.message.includes('secret-provider-config'),
  );
});
test('Antigravity refuses shell wrappers and malformed models before execution', async () => {
  for (const [command, model] of [
    ['agy', 'gemini'],
    ['C:/agy.cmd', 'gemini'],
    [process.execPath, 'model; command'],
  ])
    await assert.rejects(
      runAntigravityTurn({
        command,
        model,
        cwd: tmpdir(),
        prompt: '',
        schema: {},
      }),
      (e) => e.code === 'ANTIGRAVITY_CONFIGURATION_REQUIRED',
    );
});

test('Antigravity requires an actual strict runtime receipt when requested', async () => {
  await assert.rejects(
    run(
      emits({ event: 'init', init: { permission_mode: 'always-proceed' } }) +
        emits(event()),
      { requireStrict: true },
    ),
    (e) => e.code === 'ANTIGRAVITY_POLICY_UNVERIFIED',
  );
  await assert.rejects(
    run(emits(event()), { requireStrict: true }),
    (e) => e.code === 'ANTIGRAVITY_POLICY_UNVERIFIED',
  );
  assert.equal(
    (
      await run(
        emits({ event: 'init', init: { permission_mode: 'strict' } }) +
          emits(event()),
        { requireStrict: true },
      )
    ).observedTurns,
    2,
  );
});
