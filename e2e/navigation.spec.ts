import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test('should redirect to login when not authenticated', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/.*login/)
  })

  test('should redirect root to dashboard or login', async ({ page }) => {
    await page.goto('/')
    // Should redirect to either login (if not authenticated) or dashboard (if authenticated)
    await expect(page).toHaveURL(/.*\/(login|dashboard)/)
  })
})
