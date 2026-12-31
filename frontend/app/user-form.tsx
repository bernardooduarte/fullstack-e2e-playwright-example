'use client'

import { useActionState } from 'react'
import { addUser } from './actions'

export function UserForm() {
  const [error, action, pending] = useActionState(addUser, null)

  return (
    <form action={action}>
      <input name="name" placeholder="Nome" aria-label="Nome" required />
      <input name="email" type="email" placeholder="Email" aria-label="Email" required />
      <button disabled={pending}>Adicionar</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
