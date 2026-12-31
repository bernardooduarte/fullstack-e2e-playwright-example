'use server'

import { revalidatePath } from 'next/cache'
import { createUser } from './api'

export async function addUser(_previous: string | null, form: FormData): Promise<string | null> {
  const error = await createUser(String(form.get('name') ?? ''), String(form.get('email') ?? ''))
  if (!error) revalidatePath('/')
  return error
}
