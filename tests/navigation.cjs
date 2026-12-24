// Follow the public navigation; tests of individual games opt into the All games view.
async function gallery(page){
  // The first lesson attaches on its first animation frame, after load can finish.
  // Wait for a public route instead of silently returning during that gap.
  await page.locator('#sr-exit:visible, #pf-all:visible, .pf-gallery-nav:visible').first().waitFor();
  if(await page.locator('#sr-exit').isVisible())await page.locator('#sr-exit').click();else if(await page.locator('#pf-all').isVisible())await page.locator('#pf-all').click();
  await page.locator('body.pf-gallery #grid').waitFor();
}
async function more(page){if(await page.locator('#pf-more-menu').isVisible())return;await gallery(page);await page.locator('#pf-gallery-more').click();}
async function item(page,group,choice){
  await page.locator('[data-item="'+group+'"]').click();
  await page.locator('[data-item="'+choice+'"]').click();
}
module.exports={gallery,more,item};
