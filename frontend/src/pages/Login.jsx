import { useState } from 'react'
import axios from 'axios'

export default function Login(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await axios.post(import.meta.env.VITE_API_URL + '/api/auth/login', { email, password })
      localStorage.setItem('token', data.token)
      window.location.href = '/'
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed')
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm space-y-3">
      <h1 className="text-xl font-semibold">Login</h1>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <input className="w-full border p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="w-full border p-2" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="px-3 py-2 bg-black text-white rounded">Sign in</button>
    </form>
  )
}
