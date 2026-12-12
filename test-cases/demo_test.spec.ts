import {test, expect} from '@playwright/test';

test('demo test', async ({ page }) => {
    await page.goto("https://demowebshop.tricentis.com/")
    await expect(page).toHaveTitle("Demo Web Shop")
    await page.locator("text=Log in").click()
    await expect(page).toHaveURL("https://demowebshop.tricentis.com/login")
})