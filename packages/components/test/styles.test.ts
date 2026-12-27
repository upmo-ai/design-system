import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(__dirname, '../src/styles.css'), 'utf8');

/** The declarations of the rule whose selector list matches exactly. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`));
  if (!match) throw new Error(`No rule for ${selector}`);
  return match[1];
}

describe('styles.css focus', () => {
  it('gives inputs the one focus ring: 2px solid --focus, 2px offset', () => {
    const body = rule('.upmo-input:focus-visible,\n.upmo-input:focus-within');
    expect(body).toContain('outline: 2px solid var(--focus)');
    expect(body).toContain('outline-offset: 2px');
    expect(body).not.toContain('box-shadow');
  });

  it("points Mantine's focus ring at the --focus token", () => {
    expect(rule('.mantine-focus-auto:focus-visible,\n.mantine-focus-always:focus')).toContain(
      'outline-color: var(--focus)',
    );
  });
});

describe('styles.css control heights', () => {
  it.each([
    ['xs', '--control-sm'],
    ['sm', '--control-sm'],
    ['md', '--control-md'],
    ['lg', '--control-lg'],
  ])('pins Button %s to %s', (size, token) => {
    expect(rule(`.upmo-button[data-size='${size}']`)).toContain(`height: var(${token})`);
  });

  it('pins IconButton sizes to the control tokens', () => {
    const body = rule('.upmo-icon-button');
    expect(body).toContain('--ai-size-md: var(--control-sm)');
    expect(body).toContain('--ai-size-lg: var(--control-md)');
    expect(body).toContain('--ai-size-xl: var(--control-lg)');
  });
});

describe('styles.css dimmed text', () => {
  it('never dims finished checklist steps: ink-muted under opacity falls below 4.5:1', () => {
    expect(css).not.toMatch(/\.upmo-checklist__item--done[^{]*\{[^}]*opacity/);
  });
});

describe('styles.css date calendar', () => {
  it('paints weekend days with the danger token, not Mantine red', () => {
    expect(rule(".upmo-date-input__day[data-weekend]:not([data-selected])")).toContain('color: var(--danger)');
  });

  it('marks today with an outline and an underline, not colour alone', () => {
    const body = rule('.upmo-date-input__day[data-today]:not([data-selected], [data-in-range])');
    expect(body).toContain('outline: 1px solid var(--border-strong)');
    expect(body).toContain('text-decoration: underline');
  });
});

describe('styles.css app frame', () => {
  it('marks the active nav item with an inline-start bar, not the tint alone', () => {
    const body = rule('.upmo-nav-item[data-active]::before,\n.upmo-nav-item__menu-item[data-active]::before');
    expect(body).toContain('inset-inline-start: 0');
    expect(body).toContain('background: var(--emerald-deep)');
  });

  it('uses logical inline properties in the app frame, wordmark and status alert styles', () => {
    const start = css.indexOf('App frame: AppFrame');
    const end = css.indexOf('In-app reduced motion');
    expect(start).toBeGreaterThan(-1);
    const section = css.slice(start, end);
    expect(section).not.toMatch(/(?:^|[\s;{])(?:padding|margin|border)-(?:left|right)\b/m);
    expect(section).not.toMatch(/(?:^|[\s;{])(?:left|right):/m);
  });
});

/** The body of every rule inside a forced-colors media block whose selector list contains `selector`. */
function forcedRules(selector: string): string[] {
  const bodies: string[] = [];
  let from = css.indexOf('@media (forced-colors: active)');
  while (from !== -1) {
    const open = css.indexOf('{', from);
    let depth = 1;
    let i = open + 1;
    while (depth > 0 && i < css.length) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') depth--;
      i++;
    }
    const block = css.slice(open + 1, i - 1);
    for (const m of block.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectors = m[1]
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .split(',')
        .map((s) => s.trim());
      if (selectors.includes(selector)) bodies.push(m[2]);
    }
    from = css.indexOf('@media (forced-colors: active)', i);
  }
  return bodies;
}

describe('styles.css chart marks in forced colours', () => {
  it.each(['.upmo-grouped-bar__bar', '.upmo-donut__slice', '.upmo-combo__bar', '.upmo-chart__marker'])(
    'gives %s a CanvasText edge',
    (selector) => {
      expect(forcedRules(selector).join('\n')).toMatch(/stroke:\s*CanvasText/);
    },
  );

  it.each(['.upmo-linechart__run', '.upmo-combo__line'])('paints %s in CanvasText', (selector) => {
    expect(forcedRules(selector).join('\n')).toMatch(/stroke:\s*CanvasText/);
  });
});
