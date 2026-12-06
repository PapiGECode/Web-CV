import { chromium } from '@playwright/test';
import sharp from 'sharp';
const browser = await chromium.launch({executablePath: '/usr/bin/google-chrome', args:['--no-sandbox']});
try {
  for (const [name, viewport] of [['desktop',{width:1440,height:960}], ['mobile',{width:430,height:920}]]) {
    const page = await browser.newPage({viewport,deviceScaleFactor:2,reducedMotion:'reduce'});
    const response = await page.goto('https://kernelos.org/',{waitUntil:'domcontentloaded',timeout:45000});
    if (!response?.ok() || !/^https:\/\/(www\.)?kernelos\.org\//.test(page.url())) throw new Error('Public source not available');
    await page.getByRole('heading',{level:1}).filter({hasText:/The Gaming OS/i}).waitFor({state:'visible',timeout:20000});
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForTimeout(1700);
    const png=await page.screenshot({animations:'disabled'});
    await sharp(png).webp({quality:90}).toFile('assets/kernelos-site-'+name+'.webp');
    console.log(JSON.stringify({name,url:page.url(),status:response.status(),title:await page.title(),viewport}));
    await page.close();
  }
} finally { await browser.close(); }
