// @vitest-environment node
//
// Touch targets, measured in a real browser: jsdom has no layout and no
// `pointer: coarse`. On a touch screen small controls must answer a tap across
// 40px while keeping their drawn size, and stacked rows must be 40px tall.
//
// Opt-in, like the AppFrame drawer test: it runs only when UPMO_REQUIRE_BROWSER=1
// is set (the `test:browser` script sets it).
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { chromium, type Browser, type Page } from 'playwright-core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const enabled = process.env.UPMO_REQUIRE_BROWSER === '1';
if (enabled && !existsSync(chromium.executablePath())) {
  throw new Error(`Chromium not found at ${chromium.executablePath()}; run this in the Playwright image.`);
}

describe.skipIf(!enabled)('Touch targets in a real browser', () => {
  let browser: Browser;
  let js = '';
  let css = '';
  let mouse: Awaited<ReturnType<typeof measure>>;
  let touch: typeof mouse;

  beforeAll(async () => {
    const result = await build({
      entryPoints: [resolve(__dirname, 'fixtures/touch-targets-entry.tsx')],
      bundle: true,
      write: false,
      outdir: 'out',
      format: 'iife',
      platform: 'browser',
      jsx: 'automatic',
      minify: true,
      define: { 'process.env.NODE_ENV': '"production"' },
      logLevel: 'silent',
    });
    js = result.outputFiles.find((f) => f.path.endsWith('.js'))!.text;
    css = result.outputFiles.find((f) => f.path.endsWith('.css'))!.text;
    browser = await chromium.launch();
    mouse = await measure(false);
    touch = await measure(true);
  }, 60_000);

  afterAll(async () => {
    await browser?.close();
  });

  async function measure(touch: boolean) {
    const context = await browser.newContext({
      viewport: { width: 800, height: 900 },
      hasTouch: touch,
      isMobile: touch,
      reducedMotion: 'reduce',
    });
    try {
      const page: Page = await context.newPage();
      await page.setContent('<!doctype html><html><head></head><body style="margin:0"><div id="root"></div></body></html>');
      await page.addStyleTag({ content: css });
      await page.addScriptTag({ content: js });
      await page.getByRole('menuitem', { name: 'Rename' }).waitFor();
      await page.getByRole('option', { name: 'Fast' }).waitFor();
      const m = await page.evaluate(() => {
        const controls = [...document.querySelectorAll<HTMLElement>('#controls button')].map((el) => {
          const box = el.getBoundingClientRect();
          const x = box.left + box.width / 2;
          const y = box.top + box.height / 2;
          const hits = (dx: number, dy: number) => el.contains(document.elementFromPoint(x + dx, y + dy));
          return {
            name: el.textContent,
            width: box.width,
            height: box.height,
            tall: hits(0, -19) && hits(0, 19),
            wide: hits(-19, 0) && hits(19, 0),
          };
        });
        const heights = (selector: string) =>
          [...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect().height);
        return {
          coarse: matchMedia('(pointer: coarse)').matches,
          controls,
          nav: heights('.upmo-nav-item'),
          menu: heights('[role="menuitem"]'),
          options: heights('[role="option"]'),
        };
      });
      console.log('[measure]', JSON.stringify(m));
      return m;
    } finally {
      await context.close();
    }
  }

  it('grows the tap area to 40px on touch without changing the drawn size', () => {
    expect([mouse.coarse, touch.coarse]).toEqual([false, true]);
    expect(touch.controls).toHaveLength(3);
    for (const [i, control] of touch.controls.entries()) {
      expect(control, control.name ?? '').toMatchObject({ tall: true, wide: true });
      expect(control.height).toBeCloseTo(mouse.controls[i]!.height, 1);
      expect(control.width).toBeCloseTo(mouse.controls[i]!.width, 1);
      expect(mouse.controls[i]!.tall).toBe(false);
    }
  });

  it('makes stacked rows 40px tall on touch only', () => {
    for (const rows of ['nav', 'menu', 'options'] as const) {
      expect(touch[rows].length, rows).toBeGreaterThan(0);
      for (const height of touch[rows]) expect(height, rows).toBeGreaterThanOrEqual(40);
      for (const height of mouse[rows]) expect(height, rows).toBeLessThan(40);
    }
  });
});
