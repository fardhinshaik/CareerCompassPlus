import { useState } from 'react'
import axios from 'axios'

export default function PostJob(){
  const [form, setForm] = useState({ title:'', company:'', location:'', url:'', description:'', skills:'' })
  const token = localStorage.getItem('token')

  const submit = async (e) => {
    e.preventDefault()
    const payload = { ...form, skills: form.skills.split(',').map(s=>s.trim()).filter(Boolean) }
    await axios.post(import.meta.env.VITE_API_URL + '/api/posts/job', payload, { headers: { Authorization: `Bearer ${token}` }})
    alert('Posted!')
  }

  return (
    <form onSubmit={submit} className="space-y-2 max-w-lg">
      <h1 className="text-xl font-semibold">Post a Job</h1>
      {['title','company','location','url'].map(k=> (
        <input key={k} className="w-full border p-2" placeholder={k} value={form[k]} onChange={e=>setForm(f=>({ ...f, [k]: e.target.value }))} />
      ))}
      <textarea className="w-full border p-2" placeholder="description" value={form.description} onChange={e=>setForm(f=>({ ...f, description: e.target.value }))} />
      <input className="w-full border p-2" placeholder="skills (comma separated)" value={form.skills} onChange={e=>setForm(f=>({ ...f, skills: e.target.value }))} />
      <button className="px-3 py-2 bg-black text-white rounded">Submit</button>
    </form>
  )
}
