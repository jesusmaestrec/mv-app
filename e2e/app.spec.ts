import { expect, test } from '@playwright/test'

test('login form validates credentials and disables submit', async ({
  page
}) => {
  await page.goto('/login')

  await expect(
    page.getByRole('heading', { name: 'Bienvenido de nuevo' })
  ).toBeVisible()

  const submit = page.getByRole('button', { name: 'Continuar' })
  await expect(submit).toBeDisabled()

  await page.getByPlaceholder('tu@email.com').fill('invalid')
  await page.getByPlaceholder('••••••••').fill('short')
  await expect(submit).toBeDisabled()

  await page.getByPlaceholder('tu@email.com').fill('test@example.com')
  await page.getByPlaceholder('••••••••').fill('password123')
  await expect(submit).toBeEnabled()
})

test('unknown routes redirect to the dashboard entry', async ({ page }) => {
  await page.goto('/ruta-desconocida')
  await expect(page).toHaveURL(/\/(login|dashboard)$/)
})

test('shows an offline status after losing connectivity', async ({
  page,
  context
}) => {
  await page.goto('/login')
  await context.setOffline(true)

  await expect(page.getByText('Sin conexión')).toBeVisible()

  await context.setOffline(false)
  await expect(page.getByText('Sin conexión')).toBeHidden()
})
