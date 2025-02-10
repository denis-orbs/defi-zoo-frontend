import { useState } from 'react'

import { ADMIN_PASSWORD_HASH, hashPassword } from '../utils'

interface LoginFormProps {
  onAuthenticated: () => void
}

export function LoginForm({ onAuthenticated }: LoginFormProps) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const hashedPassword = await hashPassword(password)
    if (hashedPassword === ADMIN_PASSWORD_HASH) {
      onAuthenticated()
      setError('')
    } else {
      setError('Invalid password')
    }
  }

  return (
    <div className='flex min-h-screen items-center justify-center'>
      <form onSubmit={handleSubmit} className='w-full max-w-md space-y-4'>
        <h1 className='mb-8 text-center text-3xl font-bold text-neutral-50'>Admin Access</h1>
        <div className='space-y-2'>
          <input
            type='password'
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder='Enter admin password'
            className='w-full rounded-lg bg-neutral-900 px-3 py-2 text-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500'
          />
          {error && <p className='text-sm text-error-500'>{error}</p>}
        </div>
        <button
          type='submit'
          className='w-full rounded-lg bg-primary-600 px-4 py-2 text-buttonText hover:bg-primary-700'
        >
          Access Admin Panel
        </button>
      </form>
    </div>
  )
}
