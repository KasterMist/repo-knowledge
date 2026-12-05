import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  readdir,
  symlink,
  rm,
  realpath,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  windowsAntigravityEnvironment,
  collectAntigravityProcess,
  runAntigravityTurn,
} from '../../packages/core/dist/index.js';

test('isolated Windows child paths do not mutate inherited state or copy account files', async () => {
  const base = await mkdtemp(join(tmpdir(), 'repo-knowledge-profile-'));
  try {
    const original = join(base, 'original'),
      profile = join(base, 'profile');
    await mkdir(original);
    await mkdir(profile);
    await writeFile(
      join(original, 'account.json'),
      'self-authored-secret-sentinel',
    );
    const inherited = Object.freeze({
      ...process.env,
      USERPROFILE: original,
      userprofile: original,
      HOME: original,
      APPDATA: original,
      LOCALAPPDATA: original,
      MODEL_SENTINEL: 'unchanged',
    });
    const result = await windowsAntigravityEnvironment(profile, inherited);
    assert.equal(result.home, await realpath(profile));
    assert.equal(result.env.USERPROFILE, result.home);
    assert.equal(result.env.HOME, result.home);
    assert.equal(result.env.APPDATA, join(result.home, 'AppData', 'Roaming'));
    assert.equal(
      result.env.LOCALAPPDATA,
      join(result.home, 'AppData', 'Local'),
    );
    assert.equal(result.env.userprofile, undefined);
    assert.equal(result.env.MODEL_SENTINEL, 'unchanged');
    assert.equal(inherited.USERPROFILE, original);
    assert.equal(
      await readFile(join(original, 'account.json'), 'utf8'),
      'self-authored-secret-sentinel',
    );
    assert.deepEqual(await readdir(profile), ['AppData']);
    const response = await collectAntigravityProcess({
      command: process.execPath,
      cwd: base,
      env: result.env,
      args: [
        '-e',
        `console.log(JSON.stringify({event:'result',result:{status:'SUCCESS',num_turns:1,usage:{total_tokens:0},structured_output:{home:process.env.USERPROFILE,roaming:process.env.APPDATA}}}));`,
      ],
      timeoutMs: 4000,
    });
    assert.equal(response.output.home, result.home);
    assert.equal(response.output.roaming, result.env.APPDATA);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('profile rejects relative, missing, file and escaping linked directories before writing through them', async () => {
  const base = await mkdtemp(
    join(tmpdir(), 'repo-knowledge-profile-boundary-'),
  );
  try {
    const profile = join(base, 'profile'),
      outside = join(base, 'outside');
    await mkdir(profile);
    await mkdir(outside);
    const file = join(base, 'file');
    await writeFile(file, 'not a directory');
    for (const path of ['relative', join(base, 'missing'), file])
      await assert.rejects(
        windowsAntigravityEnvironment(path),
        (e) => e.code === 'ANTIGRAVITY_PROFILE_INVALID',
      );
    await symlink(
      outside,
      join(profile, 'AppData'),
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    await assert.rejects(
      windowsAntigravityEnvironment(profile),
      (e) => e.code === 'ANTIGRAVITY_PROFILE_INVALID',
    );
    assert.deepEqual(await readdir(outside), []);
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test('profile-specific hooks remain refused; other platforms do not silently adopt Windows isolation', async () => {
  const profile = await mkdtemp(join(tmpdir(), 'repo-knowledge-profile-hook-'));
  try {
    await mkdir(join(profile, '.gemini', 'config'), { recursive: true });
    await writeFile(join(profile, '.gemini', 'config', 'hooks.json'), '{}');
    await assert.rejects(
      runAntigravityTurn({
        command: process.execPath,
        cwd: tmpdir(),
        profileDirectory: profile,
        model: 'gemini-4-neon-low',
        prompt: '',
        schema: {},
      }),
      (e) =>
        e.code ===
        (process.platform === 'win32'
          ? 'ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED'
          : 'ANTIGRAVITY_PROFILE_UNSUPPORTED'),
    );
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
});
