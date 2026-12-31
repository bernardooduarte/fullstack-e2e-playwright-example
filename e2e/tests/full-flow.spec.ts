import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const API_URL = process.env.API_URL || 'http://localhost:3001';

test.beforeEach(async ({ request, page }) => {
    const reset = await request.post(`${API_URL}/api/testing/reset`);
    expect(reset.status(), await reset.text()).toBe(204);
    await page.goto('/');
});

const users = (page: Page) => page.getByRole('listitem');

async function addUser(page: Page, name: string, email: string) {
    await page.getByPlaceholder('Nome').fill(name);
    await page.getByPlaceholder('Email').fill(email);
    await page.getByRole('button', { name: 'Adicionar' }).click();
}

test('deve listar o usuário criado pelo seed no banco', async ({ page }) => {
    await expect(users(page)).toHaveText(['Tester test@example.com']);
});

test('deve cadastrar um novo usuário e persistir na lista', async ({ page }) => {
    await addUser(page, 'Novo Usuario', 'novo@example.com');
    await expect(users(page)).toHaveCount(2);

    await page.reload();

    await expect(users(page).last()).toHaveText('Novo Usuario novo@example.com');
});

test('deve recusar email repetido sem criar outro usuário', async ({ page }) => {
    await addUser(page, 'Outro', 'TEST@example.com');

    await expect(page.getByRole('main').getByRole('alert')).toHaveText('Este email já está cadastrado');
    await expect(users(page)).toHaveCount(1);
});

test('deve bloquear o envio de email inválido', async ({ page }) => {
    await addUser(page, 'Outro', 'sem-arroba');

    await expect(page.locator('input:invalid')).toHaveAttribute('name', 'email');
    await expect(users(page)).toHaveCount(1);
});

test('deve exibir o texto do usuário sem interpretar HTML', async ({ page }) => {
    await addUser(page, '<img src=x onerror=alert(1)>', 'html@example.com');

    await expect(users(page).last()).toContainText('<img src=x onerror=alert(1)>');
    await expect(page.locator('li img')).toHaveCount(0);
});

test('deve começar cada teste com o banco limpo', async ({ page, request }) => {
    await addUser(page, 'Temporario', 'temp@example.com');
    await expect(users(page)).toHaveCount(2);

    await request.post(`${API_URL}/api/testing/reset`);
    await page.reload();

    await expect(users(page)).toHaveCount(1);
});

test('API deve validar os dados recebidos', async ({ request }) => {
    const semEmail = await request.post(`${API_URL}/api/users`, { data: { name: 'X' } });
    expect(semEmail.status()).toBe(400);

    const tipoErrado = await request.post(`${API_URL}/api/users`, { data: { name: 1, email: {} } });
    expect(tipoErrado.status()).toBe(400);
});

test('a rota antiga de reset, sem proteção, não deve existir', async ({ request }) => {
    expect((await request.post(`${API_URL}/reset`)).status()).toBe(404);
});

test('a página não deve ter violações de acessibilidade detectáveis', async ({ page }) => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
});
