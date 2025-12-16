import { chromium } from 'playwright';

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
const page = await context.newPage();

// Clear storage and go to page
await page.goto('http://localhost:3000');
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(2000);

// Screenshot default (should be dark based on defaultTheme)
await page.screenshot({ path: 'screenshot-dark.png' });

// Click light theme button and wait for transition
await page.click('button[title="Light mode"]');
await page.waitForTimeout(1000);
await page.screenshot({ path: 'screenshot-light.png' });

await browser.close();
console.log('Screenshots saved: dark and light themes');
