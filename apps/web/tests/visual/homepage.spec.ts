/* eslint-disable */
import { test, expect } from '@playwright/test'

test.describe('Visual Regression – Homepage', () => {
  test('homepage matches screenshot baseline', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    // Hide dynamic content to stabilize snapshot
    await page.addStyleTag({
      content: `
        [data-testid="dynamic-date"],
        [data-testid="user-avatar"],
        video,
        iframe {
          visibility: hidden !important;
        }
      `,
    })
    await expect(page).toHaveScreenshot('homepage.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.02,
    })
  })

  test('hero section matches screenshot baseline', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const hero = page.locator('[data-testid="hero-section"]').first()
    if (await hero.isVisible()) {
      await expect(hero).toHaveScreenshot('homepage-hero.png', {
        maxDiffPixelRatio: 0.02,
      })
    }
  })

  test('navigation bar matches screenshot baseline', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const nav = page.locator('nav').first()
    await expect(nav).toHaveScreenshot('homepage-nav.png', {
      maxDiffPixelRatio: 0.01,
    })
  })

  test('homepage on mobile viewport matches baseline', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot('homepage-mobile.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.02,
    })
  })

  test('dark mode homepage matches baseline', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    await expect(page).toHaveScreenshot('homepage-dark.png', {
      fullPage: true,
      maxDiffPixelRatio: 0.02,
    })
  })

  test('footer matches screenshot baseline', async ({ page }) => {
    await page.goto('/')
    await page.waitForLoadState('networkidle')
    const footer = page.locator('footer').first()
    if (await footer.isVisible()) {
      await expect(footer).toHaveScreenshot('homepage-footer.png', {
        maxDiffPixelRatio: 0.02,
      })
    }
  })
})
