const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page, context }, info) => {
  if (info.project.name.endsWith('slow-cpu')) {
    const session = await context.newCDPSession(page);
    await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  // Keep third-party analytics and remote images out of interaction measurements.
  await page.route(/https?:\/\/(?!127\.0\.0\.1)/, route => route.abort());
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
});

test.describe('mobile navigation', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name.startsWith('desktop'));
    await page.locator('[data-menu-toggle]').tap();
    await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'true');
  });

  test('all categories and More open, collapse and preserve usable links', async ({ page }) => {
    await page.locator('[data-mobile-services-toggle]').tap();
    const categories = page.locator('.mobile-service-toggle');
    for (let i = 0; i < await categories.count(); i++) {
      const button = categories.nth(i);
      await button.tap();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('.mobile-service.is-open')).toHaveCount(1);
      const content = page.locator('#' + await button.getAttribute('aria-controls'));
      await expect(content).toHaveJSProperty('inert', false);
      await expect(content).toHaveCSS('opacity', '1');
      await expect(content.locator('a').first()).toHaveAttribute('href', /^\/services\//);
    }
    await page.locator('[data-mobile-services-toggle]').tap();
    await expect(page.locator('#mobile-services-list')).toHaveJSProperty('inert', true);
    await page.locator('[data-mobile-more-toggle]').tap();
    await expect(page.locator('#mobile-more-menu')).toHaveCSS('opacity', '1');
    await page.locator('#mobile-more-menu a[href="/about/"]').tap();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'false');
  });

  test('rapid reversals and parent/child overlaps settle without stale states or scrolls', async ({ page }) => {
    await page.locator('[data-mobile-services-toggle]').tap();
    await expect(page.locator('#mobile-services-list')).toHaveCSS('opacity', '1');
    const result = await page.evaluate(async () => {
      const services = document.querySelector('[data-mobile-services-toggle]');
      const more = document.querySelector('[data-mobile-more-toggle]');
      const buttons = [...document.querySelectorAll('.mobile-service-toggle')];
      const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
      // DOM clicks deliberately bypass the automation driver's animation/stability waits.
      for (let i = 0; i < 14; i++) {
        buttons[i % buttons.length].click();
        more.click();
        if (i === 4 || i === 5) services.click();
        await pause(25);
      }
      const last = buttons[buttons.length - 1];
      if (last.getAttribute('aria-expanded') !== 'true') last.click();
      await pause(250);
      const panel = document.querySelector('.mobile-panel');
      const scroll = panel.scrollTop;
      await pause(350);
      return {
        scrollShift: panel.scrollTop - scroll,
        active: buttons.filter(b => b.getAttribute('aria-expanded') === 'true').length,
        categories: buttons.map(button => {
          const content = document.getElementById(button.getAttribute('aria-controls'));
          return { open: button.getAttribute('aria-expanded') === 'true', inert: content.inert, height: content.getBoundingClientRect().height };
        }),
        running: panel.getAnimations({ subtree: true }).filter(a => a.playState === 'running').length,
      };
    });
    expect(result.active).toBe(1);
    expect(result.scrollShift).toBe(0);
    expect(result.running).toBe(0);
    for (const category of result.categories) {
      expect(category.inert).toBe(!category.open);
      if (category.open) expect(category.height).toBeGreaterThan(40);
      else expect(category.height).toBe(0);
    }
    await expect(page.locator('[data-mobile-more-toggle]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('[data-mobile-services-toggle]')).toHaveAttribute('aria-expanded', 'true');
  });

  test('expansion moves surrounding items continuously and uses synchronized short transitions', async ({ page }, info) => {
    await expect(page.locator('.mobile-panel')).toHaveCSS('opacity', '1');
    const samples = await page.evaluate(async ({ controlledTiming }) => {
      const button = document.querySelector('[data-mobile-services-toggle]');
      const blog = document.querySelector('.mobile-panel > a[href="/blog/"]');
      const list = document.querySelector('#mobile-services-list');
      const record = async trigger => {
        const frames = [{ time: 0, y: blog.getBoundingClientRect().y }];
        trigger.click();
        if (controlledTiming) {
          // Windows headless WebKit can throttle rAF even on about:blank.
          // Inspect real CSS interpolation at controlled times in that engine;
          // Chromium also exercises real-time rendering, including 4x CPU load.
          const animations = document.querySelector('.mobile-panel').getAnimations({ subtree: true });
          animations.forEach(animation => animation.pause());
          for (const time of [0, 45, 90, 135, 180]) {
            animations.forEach(animation => { animation.currentTime = time; });
            frames.push({ time, y: blog.getBoundingClientRect().y });
          }
          animations.forEach(animation => animation.finish());
          return frames;
        }
        const start = performance.now();
        await new Promise(resolve => {
          const frame = now => {
            frames.push({ time: now - start, y: blog.getBoundingClientRect().y });
            if (now - start < 250) requestAnimationFrame(frame);
            else resolve();
          };
          requestAnimationFrame(frame);
        });
        return frames;
      };
      const expansion = await record(button);
      const category = document.querySelector('.mobile-service-toggle');
      const nestedExpansion = await record(category);
      const nestedCollapse = await record(category);
      const collapse = await record(button);
      return {
        expansion, nestedExpansion, nestedCollapse, collapse,
        duration: getComputedStyle(list).transitionDuration,
        arrowDuration: getComputedStyle(button.querySelector('.chevron')).transitionDuration,
        delay: getComputedStyle(list).transitionDelay,
        animations: [...document.querySelector('.mobile-panel').children].map(el => getComputedStyle(el).animationName),
      };
    }, { controlledTiming: info.project.name === 'iphone-webkit' });
    await info.attach('expansion-frames', { body: JSON.stringify(samples), contentType: 'application/json' });
    expect(samples.duration).toBe('0.18s, 0.18s');
    expect(samples.arrowDuration).toBe('0.18s');
    expect(samples.delay.split(',').every(delay => parseFloat(delay) === 0)).toBe(true);
    expect(samples.animations.every(name => name === 'none')).toBe(true);
    for (const [name, direction] of [['expansion', 1], ['nestedExpansion', 1], ['nestedCollapse', -1], ['collapse', -1]]) {
      const positions = samples[name].map(s => s.y * direction);
      expect(positions.at(-1)).toBeGreaterThan(positions[0] + 100);
      expect(positions.some(y => y > positions[0] + 1 && y < positions.at(-1) - 1)).toBe(true);
      for (let i = 1; i < positions.length; i++) expect(positions[i]).toBeGreaterThanOrEqual(positions[i - 1] - 1);
    }
  });

  test('reduced motion, Escape, and reopening do not leave animations or blocked controls', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('[data-mobile-services-toggle]').tap();
    await page.locator('.mobile-service-toggle').first().tap();
    await expect(page.locator('.mobile-service-content').first()).toHaveCSS('opacity', '1');
    expect(await page.locator('.mobile-panel').evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-menu-toggle]')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.mobile-panel')).toHaveCSS('visibility', 'hidden');
    await page.locator('[data-menu-toggle]').tap();
    await expect(page.locator('.mobile-panel')).toHaveCSS('visibility', 'visible');
    await page.locator('[data-mobile-services-toggle]').tap();
    await expect(page.locator('#mobile-services-list')).toHaveJSProperty('inert', true);
  });

  test('shared menu works on service, review and contact pages', async ({ page }) => {
    for (const route of ['/services/parquet-flooring/', '/reviews/', '/contact/']) {
      await page.goto(route);
      await page.locator('[data-menu-toggle]').tap();
      await page.locator('[data-mobile-more-toggle]').tap();
      await expect(page.locator('#mobile-more-menu')).toHaveCSS('opacity', '1');
      await page.locator('[data-mobile-more-toggle]').tap();
      await expect(page.locator('#mobile-more-menu')).toHaveCSS('opacity', '0');
    }
  });
});

test('desktop navigation retains its original dropdown behaviour', async ({ page }, info) => {
  test.skip(!info.project.name.startsWith('desktop'));
  await expect(page.locator('[data-menu-toggle]')).toBeHidden();
  await page.locator('[data-services-toggle]').hover();
  await expect(page.locator('#services-mega')).toHaveCSS('opacity', '1');
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-services-toggle]')).toHaveAttribute('aria-expanded', 'false');
  await page.locator('[data-more-toggle]').hover();
  await expect(page.locator('#more-menu')).toHaveCSS('opacity', '1');
});
