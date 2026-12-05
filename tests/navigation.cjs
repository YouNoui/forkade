// Follow the public navigation; tests of individual games opt into the All games view.
async function gallery(page){if(await page.locator('#sr-exit').isVisible())await page.locator('#sr-exit').click();else if(await page.locator('#pf-all').isVisible())await page.locator('#pf-all').click();}
async function more(page){if(await page.locator('#pf-more-menu').isVisible())return;await gallery(page);await page.locator('#pf-gallery-more').click();}
module.exports={gallery,more};
