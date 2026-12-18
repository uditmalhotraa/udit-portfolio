import { expect, test } from "@playwright/test";

test("one stem branches to all five pills across responsive layouts", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 390, 540, 541, 600, 720, 768, 840, 841, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    const geometry = await page.locator(".book-outcomes").evaluate(group => {
      const fan = [...group.querySelectorAll(".book-fan-wide, .book-fan-narrow")]
        .find(node => node.getBoundingClientRect().height > 0);
      const pills = [...group.querySelectorAll("li")].map(node => node.getBoundingClientRect());
      const paths = [...fan.querySelectorAll(".book-wire-track")];
      const stem = group.querySelector(".book-output-wire").getBoundingClientRect();
      const hub = group.previousElementSibling.getBoundingClientRect();
      const middle = rect => rect.x + rect.width / 2;
      const errors = [Math.abs(stem.top - hub.bottom), Math.abs(middle(stem) - middle(hub))];
      paths.forEach((path, index) => {
        const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
        const end = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM());
        errors.push(Math.hypot(start.x - middle(stem), start.y - stem.bottom),
          Math.hypot(end.x - middle(pills[index]), end.y - pills[index].top));
      });
      return { errors, count: paths.length, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    expect(geometry.count).toBe(5);
    expect(Math.max(...geometry.errors), 'Endpoint alignment at ' + width).toBeLessThan(1);
    expect(geometry.overflow, 'Horizontal overflow at ' + width).toBe(false);
  }
});
