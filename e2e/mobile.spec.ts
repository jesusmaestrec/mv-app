import { expect, test } from '@playwright/test'

test('login layout remains usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 915 })
  await page.goto('/login')

  await expect(
    page.getByRole('heading', { name: 'Bienvenido de nuevo' })
  ).toBeVisible()
  await expect(page.getByPlaceholder('tu@email.com')).toBeVisible()
  await expect(page.getByPlaceholder('••••••••')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeVisible()
})
