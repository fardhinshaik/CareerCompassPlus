import { useEffect, useState } from 'react'
import axios from 'axios'

export default function Browse(){
  const [q, setQ] = useState('')
  const [location, setLocation] = useState('')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(false)

  const fetchJobs = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get(import.meta.env.VITE_API_URL + '/api/jobs', { params: { q, location, limit: 20 }})
      setJobs(data.jobs)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchJobs() }, [])

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input className="border p-2" placeholder="Keyword" value={q} onChange={e=>setQ(e.target.value)} />
        <input className="border p-2" placeholder="Location" value={location} onChange={e=>setLocation(e.target.value)} />
        <button onClick={fetchJobs} className="px-3 py-2 bg-black text-white rounded">Search</button>
      </div>
      {loading ? <div>Loading...</div> : (
        <ul className="space-y-3">
          {jobs.map(j => (
            <li key={j._id || j.normalizedHash} className="border p-3 bg-white rounded">
              <div className="font-semibold">{j.title}</div>
              <div className="text-sm text-gray-600">{j.company} • {j.location}</div>
              <a className="text-blue-600 text-sm" href={j.url} target="_blank" rel="noreferrer">View</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
