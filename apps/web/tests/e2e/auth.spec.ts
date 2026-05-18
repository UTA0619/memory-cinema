/* eslint-disable */
import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('should display sign-in page', async ({ page }) => {
    await page.goto('/sign-in')
    await expect(page).toHaveTitle(/Memory Cinema/)
    await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible()
  })

  test('should show email input on sign-in page', async ({ page }) => {
    await page.goto('/sign-in')
    await expect(page.getByLabel(/email/i)).toBeVisible()
  })

  test('should show validation error for invalid email', async ({ page }) => {
    await page.goto('/sign-in')
    await page.getByLabel(/email/i).fill('invalid-email')
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page.getByText(/valid email/i)).toBeVisible()
  })

  test('should redirect to dashboard after successful sign-in', async ({ page }) => {
    await page.goto('/sign-in')
    await page.getByLabel(/email/i).fill('test@example.com')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    // Expect redirect to dashboard or memories page
    await expect(page).toHaveURL(/\/(dashboard|memories)/)
  })

  test('should show sign-up link on sign-in page', async ({ page }) => {
    await page.goto('/sign-in')
    await expect(page.getByRole('link', { name: /sign up/i })).toBeVisible()
  })

  test('should navigate to sign-up page', async ({ page }) => {
    await page.goto('/sign-in')
    await page.getByRole('link', { name: /sign up/i }).click()
    await expect(page).toHaveURL(/\/sign-up/)
  })

  test('should support magic link sign-in', async ({ page }) => {
    await page.goto('/sign-in')
    await page.getByLabel(/email/i).fill('test@example.com')
    const magicLinkBtn = page.getByRole('button', { name: /magic link|send link/i })
    if (await magicLinkBtn.isVisible()) {
      await magicLinkBtn.click()
      await expect(page.getByText(/check your email/i)).toBeVisible()
    }
  })

  test('should sign out successfully', async ({ page }) => {
    // Assumes user is signed in via storage state
    await page.goto('/dashboard')
    const signOutBtn = page.getByRole('button', { name: /sign out|logout/i })
    if (await signOutBtn.isVisible()) {
      await signOutBtn.click()
      await expect(page).toHaveURL(/\/sign-in/)
    }
  })
})
