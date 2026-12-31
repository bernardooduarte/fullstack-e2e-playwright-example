// Lida só no servidor do Next.js: o navegador nunca acessa o backend diretamente.
const API_URL = process.env.API_URL ?? 'http://localhost:3001'

export type User = { id: number; name: string; email: string }

export async function listUsers(): Promise<User[]> {
  const response = await fetch(`${API_URL}/api/users`, { cache: 'no-store' })
  if (!response.ok) throw new Error(`Falha ao listar usuários: ${response.status}`)
  return response.json()
}

export async function createUser(name: string, email: string): Promise<string | null> {
  const response = await fetch(`${API_URL}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email }),
  })
  if (response.ok) return null
  if (response.status >= 500) return 'Não foi possível cadastrar. Tente de novo.'
  return (await response.json()).error
}
