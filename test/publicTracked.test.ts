import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : f === '.DS_Store' ? [] : [p];
  });

describe('public/', () => {
  it('has no git-ignored files (they would be missing on GitHub Pages)', () => {
    const files = walk('public');
    let ignored = '';
    try {
      ignored = execFileSync('git', ['check-ignore', ...files], { encoding: 'utf8' });
    } catch (e) {
      // exit code 1 = nothing ignored
      if ((e as { status?: number }).status !== 1) throw e;
    }
    expect(ignored.trim()).toBe('');
  });
});
