import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'TaskFlow' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Sign in to your account' })).toBeVisible()
  })

  test('should navigate to signup page', async ({ page }) => {
    await page.goto('/login')
    await page.getByRole('link', { name: 'create a new account' }).click()
    await expect(page).toHaveURL(/.*signup/)
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
  })

  test('should navigate back to login from signup', async ({ page }) => {
    await page.goto('/signup')
    await page.getByRole('link', { name: 'sign in to your existing account' }).click()
    await expect(page).toHaveURL(/.*login/)
  })

  test('should show validation error for mismatched passwords', async ({ page }) => {
    await page.goto('/signup')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', 'password123')
    await page.fill('input[name="confirm-password"]', 'password456')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByText('Passwords do not match')).toBeVisible()
  })

  test('should show validation error for short password', async ({ page }) => {
    await page.goto('/signup')
    await page.fill('input[name="email"]', 'test@example.com')
    await page.fill('input[name="password"]', '12345')
    await page.fill('input[name="confirm-password"]', '12345')
    await page.getByRole('button', { name: 'Create account' }).click()
    await expect(page.getByText('Password must be at least 6 characters')).toBeVisible()
  })
})
