import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// All CSS is global once loaded, so a class one game defines styles any other game that uses
// the same name. Each class a selector starts with belongs to one game, or to the shared code.
// A game's theme may restyle shared classes, but only under its own :root[data-game='…'].

// Read from disk: the tests load no CSS.
const SRC = join(__dirname, '..');
const sheets = (readdirSync(SRC, { recursive: true }) as string[])
  .filter((path) => path.endsWith('.css'))
  .map((path) => [path, readFileSync(join(SRC, path), 'utf8')] as const);

const OWNERS = [/^games\/wow\/(retail|forever|classic)\//, /^games\/(wow|lol)\//];

const ownerOf = (path: string): string => {
  for (const owner of OWNERS) {
    const match = path.match(owner);
    if (match) return match[0];
  }
  return 'shared';
};

/** A selector list split on its own commas, not on those inside :is() or :not(). */
const splitSelectors = (list: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of list) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  return [...parts, current].map((part) => part.trim());
};

/** The classes the selectors of a sheet start with. */
const leadingClasses = (css: string): string[] =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)]
    .map(([, list]) => list.trim())
    .filter((list) => !list.startsWith('@'))
    .flatMap(splitSelectors)
    .flatMap((selector) => selector.match(/^\.([a-zA-Z][\w-]*)/)?.[1] ?? []);

describe('CSS classes', () => {
  it('each belong to a single game, or to the shared code', () => {
    const owners = new Map<string, Set<string>>();
    for (const [path, css] of sheets) {
      for (const name of leadingClasses(css)) {
        owners.set(name, (owners.get(name) ?? new Set()).add(ownerOf(path)));
      }
    }

    expect(sheets.length).toBeGreaterThan(50);
    const shared = [...owners]
      .filter(([, by]) => by.size > 1)
      .map(([name, by]) => `.${name}: ${[...by].join(', ')}`);
    expect(shared).toEqual([]);
  });
});
