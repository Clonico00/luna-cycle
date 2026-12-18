import { test, expect, type BrowserContext } from '@playwright/test';

/** A made-up session the fake Supabase accepts. */
async function signIn(context: BrowserContext) {
  const session = {
    access_token: 'test.test.test',
    token_type: 'bearer',
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: 'test',
    user: { id: '00000000-0000-0000-0000-000000000001', email: 'test@example.com' },
  };
  const value = `base64-${Buffer.from(JSON.stringify(session)).toString('base64url')}`;
  await context.addCookies([
    { name: 'sb-localhost-auth-token', value, url: 'http://localhost:3456' },
  ]);
  await context.addInitScript(() => window.localStorage.setItem('lunara-tour-v2', '1'));
}

test('a visitor sees the landing page and can ask for a sign-in link', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Empezar' }).click();
  await page.getByRole('textbox').fill('test@example.com');
  await page.getByRole('button', { name: /enlace de acceso/i }).click();
  await expect(page.getByText('¡Revisa tu email!')).toBeVisible();
});

test('private screens send visitors to the sign-in page', async ({ page }) => {
  await page.goto('/phases');
  await expect(page).toHaveURL(/\/auth\/login/);
});

test('a signed-in user moves through the app and saves how she feels', async ({
  page,
  context,
}) => {
  await signIn(context);
  await page.goto('/');
  await expect(page.getByText('Día del ciclo')).toBeVisible();

  await page.getByRole('link', { name: 'Fases' }).click();
  await page.getByRole('slider').fill('15');
  await expect(page.getByRole('heading', { name: 'Ovulación' })).toBeVisible();

  await page.getByRole('link', { name: 'Calendario' }).click();
  await expect(page.getByText('Último periodo')).toBeVisible();

  await page.getByRole('link', { name: 'Lunara' }).click();
  await page.getByRole('link', { name: 'Anotar cómo te sientes' }).click();
  await page.getByRole('button', { name: 'Tranquila' }).click();
  await page.getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByRole('button', { name: 'Guardado' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Tranquila' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});
