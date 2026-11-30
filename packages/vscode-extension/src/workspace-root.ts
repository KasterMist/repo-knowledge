import { realpath } from 'node:fs/promises';
import { relative } from 'node:path';

/** URI spelling can differ from core realpath (Windows 8.3 names or directory aliases). */
export async function matchWorkspaceRoot<T extends { uri: { fsPath: string } }>(
  folders: readonly T[],
  root: string,
) {
  const canonical = await realpath(root);
  for (const folder of folders) {
    try {
      if (relative(await realpath(folder.uri.fsPath), canonical) === '')
        return folder;
    } catch {
      // A missing workspace folder is never a match for another repository.
    }
  }
  return;
}
