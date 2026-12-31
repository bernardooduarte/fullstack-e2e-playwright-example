import { listUsers } from './api'
import { UserForm } from './user-form'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const users = await listUsers()

  return (
    <main>
      <h1>Usuários</h1>
      <UserForm />
      <ul aria-label="Usuários cadastrados">
        {users.map((user) => (
          <li key={user.id}>
            <strong>{user.name}</strong> <span>{user.email}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
