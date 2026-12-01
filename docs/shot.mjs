import { chromium } from 'playwright';
const b = await chromium.connectOverCDP('http://localhost:29229');
const ctx = b.contexts()[0]; const p = await ctx.newPage();
await p.setViewportSize({ width: 1400, height: 1000 });
await p.goto('http://localhost:4601/ui/next/changelog/'); await p.waitForTimeout(800);
await p.screenshot({ path: '/home/ubuntu/changelog-desktop.png' });
await p.setViewportSize({ width: 375, height: 800 }); await p.waitForTimeout(400);
await p.screenshot({ path: '/home/ubuntu/changelog-mobile.png' });
await p.close();
