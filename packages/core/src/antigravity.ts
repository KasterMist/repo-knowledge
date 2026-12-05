import { spawn, execFile } from 'node:child_process';
import { isAbsolute, join } from 'node:path';
import { homedir } from 'node:os';
import { access, lstat, realpath, mkdir } from 'node:fs/promises';
import { KnowledgeError, within } from './files.js';
import { StringDecoder } from 'node:string_decoder';

export const antigravitySettings = {
  agentMode: '',
  toolPermission: 'strict',
  permissions: {
    allow: [],
    deny: [
      'command(*)',
      'write_file(*)',
      'read_file(*)',
      'read_url(*)',
      'execute_url(*)',
      'mcp(*)',
    ],
  },
};
const fail = (code: string) =>
  new KnowledgeError(
    code,
    `Antigravity: ${code}; no automatic retry or publication`,
  );

/** Only the child receives these paths. Never copy account files or mutate the parent environment. */
export async function windowsAntigravityEnvironment(
  directory: string,
  inherited: NodeJS.ProcessEnv = process.env,
) {
  if (!isAbsolute(directory)) throw fail('ANTIGRAVITY_PROFILE_INVALID');
  try {
    const info = await lstat(directory);
    if (!info.isDirectory() || info.isSymbolicLink())
      throw fail('ANTIGRAVITY_PROFILE_INVALID');
    const home = await realpath(directory);
    const roaming = join(home, 'AppData', 'Roaming');
    const local = join(home, 'AppData', 'Local');
    for (const path of [join(home, 'AppData'), roaming, local]) {
      try {
        await mkdir(path);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
      const child = await lstat(path);
      if (
        !child.isDirectory() ||
        child.isSymbolicLink() ||
        !within(home, await realpath(path))
      )
        throw fail('ANTIGRAVITY_PROFILE_INVALID');
    }
    const aliases = new Set(['USERPROFILE', 'HOME', 'APPDATA', 'LOCALAPPDATA']);
    const preserved = Object.fromEntries(
      Object.entries(inherited).filter(
        ([key]) => !aliases.has(key.toUpperCase()),
      ),
    );
    return {
      home,
      env: {
        ...preserved,
        USERPROFILE: home,
        HOME: home,
        APPDATA: roaming,
        LOCALAPPDATA: local,
      },
    };
  } catch {
    throw fail('ANTIGRAVITY_PROFILE_INVALID');
  }
}

/** Only installed data-only skill bundles are compatible with this backend. */
export function validateAntigravityPlugins(value: unknown) {
  if (!Array.isArray(value))
    throw fail('ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED');
  for (const entry of value) {
    if (
      !entry ||
      typeof entry !== 'object' ||
      typeof entry.enabled !== 'boolean'
    )
      throw fail('ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED');
    if (!entry.enabled) continue;
    const known = [
      'name',
      'enabled',
      'version',
      'path',
      'source',
      'skills',
      'agents',
      'rules',
      'mcpServers',
      'hooks',
    ];
    if (Object.keys(entry).some((key) => !known.includes(key)))
      throw fail('ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED');
    for (const key of ['agents', 'rules', 'mcpServers', 'hooks']) {
      if (
        entry[key] !== undefined &&
        (!Array.isArray(entry[key]) || entry[key].length)
      )
        throw fail('ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED');
    }
  }
}

/** Bounded NDJSON subprocess. No shell, no prompt/config text in errors. */
export async function collectAntigravityProcess(options: {
  command: string;
  args: string[];
  cwd: string;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
  input?: string;
  requireStrict?: boolean;
}) {
  if (options.signal?.aborted) throw fail('GENERATION_CANCELLED');
  return await new Promise<{
    output: unknown;
    observedTurns: number;
    observedTokens: number;
  }>((resolve, reject) => {
    const child = spawn(options.command, options.args, {
      cwd: options.cwd,
      env: options.env ?? process.env,
      shell: false,
      windowsHide: true,
      detached: process.platform !== 'win32',
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    const decoder = new StringDecoder('utf8');
    const inputs = new Set<number>();
    let observedTokens = 0;
    let strictConfirmed = false,
      failureCategory = '';
    const classify = (value: unknown) => {
      const message = typeof value === 'string' ? value : '';
      if (/schema|structured.output/iu.test(message))
        failureCategory = '_SCHEMA';
      else if (/auth|sign.in|credential/iu.test(message))
        failureCategory = '_AUTH';
      else if (/network|connection|tls|http|deadline/iu.test(message))
        failureCategory = '_NETWORK';
      else if (/stdin|end.of.file|eof|input/iu.test(message))
        failureCategory = '_INPUT';
    };
    let buffer = '',
      total = 0,
      error: Error | undefined,
      final: Record<string, unknown> | undefined;
    const stop = (cause: Error) => {
      error ??= cause;
      if (!child.pid) return;
      if (process.platform === 'win32') {
        execFile(
          join(
            process.env.SystemRoot ?? 'C:\\Windows',
            'System32',
            'taskkill.exe',
          ),
          ['/PID', String(child.pid), '/T', '/F'],
          { windowsHide: true },
          () => {},
        );
      } else {
        try {
          process.kill(-child.pid, 'SIGKILL');
        } catch {
          child.kill('SIGKILL');
        }
      }
    };
    const abort = () =>
      stop(
        fail(
          options.signal?.reason?.name === 'TimeoutError'
            ? 'ANTIGRAVITY_TIMEOUT'
            : 'GENERATION_CANCELLED',
        ),
      );
    const timer = setTimeout(
      () => stop(fail('ANTIGRAVITY_TIMEOUT')),
      options.timeoutMs ?? 95000,
    );
    options.signal?.addEventListener('abort', abort, { once: true });
    if (options.signal?.aborted) abort();
    const consume = (line: string) => {
      if (!line.trim() || error) return;
      try {
        const event = JSON.parse(line);
        if (event.event === 'init') {
          strictConfirmed = event.init?.permission_mode === 'strict';
          if (options.requireStrict && !strictConfirmed)
            return stop(fail('ANTIGRAVITY_POLICY_UNVERIFIED'));
        }
        if (
          event.event === 'step_update' &&
          event.step_update?.state === 'DONE'
        ) {
          if (event.step_update.step_type === 'user_input')
            inputs.add(event.step_update.step_index);
          const used = event.step_update.usage?.total_tokens;
          if (
            typeof used === 'number' &&
            Number.isSafeInteger(used) &&
            used >= 0
          )
            observedTokens += used;
          if (inputs.size > 2 || observedTokens > 40000)
            return stop(fail('ANTIGRAVITY_USAGE_LIMIT'));
        }
        if (
          event.event === 'step_update' &&
          event.step_update?.step_type === 'tool'
        )
          stop(fail('ANTIGRAVITY_UNEXPECTED_TOOL'));
        if (event.event === 'result') {
          if (final) return stop(fail('ANTIGRAVITY_DUPLICATE_RESULT'));
          final = event.result;
          classify(final?.error);
        }
      } catch {
        stop(fail('ANTIGRAVITY_INVALID_STREAM'));
      }
    };
    child.stdout.on('data', (bytes: Buffer) => {
      total += bytes.length;
      if (total > 2 * 1024 * 1024)
        return stop(fail('ANTIGRAVITY_OUTPUT_LIMIT'));
      buffer += decoder.write(bytes);
      let newline: number;
      while ((newline = buffer.indexOf('\n')) >= 0) {
        consume(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
      }
    });
    child.stdin.on('error', () => stop(fail('ANTIGRAVITY_INPUT_CLOSED')));
    child.stdin.end(options.input ?? '');
    // Drain diagnostics, but never retain account/configuration/provider text.
    child.stderr.on('data', (bytes: Buffer) => {
      classify(bytes.toString('utf8'));
      total += bytes.length;
      if (total > 2 * 1024 * 1024) stop(fail('ANTIGRAVITY_OUTPUT_LIMIT'));
    });
    const cleanup = () => {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', abort);
    };
    child.on('error', () => {
      cleanup();
      reject(fail('ANTIGRAVITY_START_FAILED'));
    });
    child.on('close', (code) => {
      cleanup();
      consume(buffer + decoder.end());
      if (error) return reject(error);
      if (code !== 0 || final?.status !== 'SUCCESS')
        return reject(fail('ANTIGRAVITY_TURN_FAILED' + failureCategory));
      if (options.requireStrict && !strictConfirmed)
        return reject(fail('ANTIGRAVITY_POLICY_UNVERIFIED'));
      const turns = final.num_turns;
      const tokens = (final.usage as { total_tokens?: unknown } | undefined)
        ?.total_tokens;
      if (
        !Number.isInteger(turns) ||
        (turns as number) < 1 ||
        (turns as number) > 2 ||
        typeof tokens !== 'number' ||
        !Number.isSafeInteger(tokens) ||
        tokens < 0 ||
        tokens > 40000
      )
        return reject(fail('ANTIGRAVITY_USAGE_LIMIT'));
      const output = final.structured_output;
      if (
        !output ||
        typeof output !== 'object' ||
        Array.isArray(output) ||
        Buffer.byteLength(JSON.stringify(output)) > 65536
      )
        return reject(fail('ANTIGRAVITY_INVALID_OUTPUT'));
      resolve({
        output,
        observedTurns: turns as number,
        observedTokens: tokens,
      });
    });
  });
}

export async function runAntigravityTurn(options: {
  command: string;
  cwd: string;
  model: string;
  prompt: string;
  schema: unknown;
  signal?: AbortSignal;
  env?: NodeJS.ProcessEnv;
  profileDirectory?: string;
}) {
  if (
    !isAbsolute(options.command) ||
    /\.(cmd|bat|ps1)$/iu.test(options.command) ||
    !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/u.test(options.model)
  )
    throw fail('ANTIGRAVITY_CONFIGURATION_REQUIRED');
  if (options.profileDirectory !== undefined && process.platform !== 'win32')
    throw fail('ANTIGRAVITY_PROFILE_UNSUPPORTED');
  const profile =
    options.profileDirectory !== undefined
      ? await windowsAntigravityEnvironment(
          options.profileDirectory,
          options.env,
        )
      : { home: homedir(), env: options.env ?? process.env };
  // Hooks/plugins may execute outside tool permission checks. Check the child's selected home.
  try {
    await access(join(profile.home, '.gemini/config/hooks.json'));
    throw fail('ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }
  const version = await new Promise<string>((resolve, reject) => {
    execFile(
      options.command,
      ['--version'],
      {
        windowsHide: true,
        timeout: 10000,
        maxBuffer: 8192,
        cwd: options.cwd,
        env: profile.env,
        ...(options.signal ? { signal: options.signal } : {}),
      },
      (error, stdout) =>
        error
          ? reject(fail('ANTIGRAVITY_PREFLIGHT_FAILED'))
          : resolve(stdout.trim()),
    );
  });
  if (!['1.5.20', '1.5.23', '1.5.24'].includes(version))
    throw fail('ANTIGRAVITY_UNVERIFIED_VERSION');
  const plugins = await new Promise<string>((resolve, reject) => {
    execFile(
      options.command,
      ['plugin', 'list', '--json'],
      {
        windowsHide: true,
        timeout: 10000,
        maxBuffer: 65536,
        cwd: options.cwd,
        env: profile.env,
        ...(options.signal ? { signal: options.signal } : {}),
      },
      (error, stdout) =>
        error ? reject(fail('ANTIGRAVITY_PREFLIGHT_FAILED')) : resolve(stdout),
    );
  });
  try {
    validateAntigravityPlugins(JSON.parse(plugins));
  } catch {
    throw fail('ANTIGRAVITY_CUSTOMIZATIONS_UNSUPPORTED');
  }
  return await collectAntigravityProcess({
    requireStrict: true,
    command: options.command,
    cwd: options.cwd,
    args: [
      '--settings',
      JSON.stringify(antigravitySettings),
      '--disable-slash-commands',
      '--model',
      options.model,
      '--input-format',
      'stream-json',
      '--output-format',
      'stream-json',
      '--print-timeout',
      '90s',
      '--json-schema',
      JSON.stringify(options.schema),
    ],
    input:
      JSON.stringify({ event: 'user', message: { content: options.prompt } }) +
      '\n',
    ...(options.signal ? { signal: options.signal } : {}),
    env: profile.env,
  });
}
