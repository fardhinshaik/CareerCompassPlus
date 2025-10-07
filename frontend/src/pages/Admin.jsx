import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Admin(){
  const [stats, setStats] = useState({ bySource: [], recent: [] })
  const [source, setSource] = useState('')

  const token = localStorage.getItem('token')

  const load = async () => {
    const { data } = await axios.get(import.meta.env.VITE_API_URL + '/api/admin/stats', {
      headers: { Authorization: `Bearer ${token}` }
    })
    setStats(data)
  }

  useEffect(() => { load() }, [])

  const del = async () => {
    await axios.delete(import.meta.env.VITE_API_URL + '/api/admin/jobs', { params: { source }, headers: { Authorization: `Bearer ${token}` }})
    await load()
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Admin Dashboard</h1>
      <div className="flex gap-2">
        <input className="border p-2" placeholder="Source to delete" value={source} onChange={e=>setSource(e.target.value)} />
        <button onClick={del} className="px-3 py-2 bg-red-600 text-white rounded">Delete</button>
      </div>
      <div>
        <h2 className="font-medium mb-2">By Source</h2>
        <ul className="text-sm list-disc pl-4">
          {stats.bySource.map(s=> <li key={s._id}>{s._id}: {s.count}</li>)}
        </ul>
      </div>
      <div>
        <h2 className="font-medium mb-2">Recent</h2>
        <ul className="space-y-2">
          {stats.recent.map(r => (
            <li key={r._id} className="border p-2 rounded bg-white">
              <div className="font-medium">{r.title}</div>
              <div className="text-sm text-gray-600">{r.company} • {r.source}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
