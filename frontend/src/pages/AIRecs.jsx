import { useState } from 'react'
import axios from 'axios'

export default function AIRecs(){
  const [file, setFile] = useState(null)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const token = localStorage.getItem('token')

  const submit = async () => {
    setError('')
    if(!file){ setError('Choose a resume file'); return }
    const form = new FormData()
    form.append('file', file)
    try {
      const { data } = await axios.post(import.meta.env.VITE_API_URL + '/api/ai/analyze', form, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setResult(data)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed')
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <input type="file" onChange={e=>setFile(e.target.files?.[0])} />
        <button onClick={submit} className="px-3 py-2 bg-black text-white rounded">Get Recommendations</button>
        {error && <div className="text-red-600 text-sm">{error}</div>}
      </div>
      {result && (
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <h2 className="font-semibold mb-2">Top 5 Recommendations</h2>
            <ul className="space-y-2">
              {result.recommendations?.map((r,i)=> (
                <li key={i} className="border p-2 rounded bg-white">
                  <div className="font-medium">{r.title} • {r.company}</div>
                  <div className="text-sm text-gray-600">Similarity: {(r.similarity*100).toFixed(1)}%</div>
                  <a className="text-blue-600 text-sm" href={r.url} target="_blank" rel="noreferrer">Open</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-semibold mb-2">Missing & Trending Skills</h2>
            <div className="text-sm"><span className="font-medium">Missing:</span> {result.missing_skills?.join(', ')}</div>
            <div className="text-sm"><span className="font-medium">Trending:</span> {result.trending_skills?.join(', ')}</div>
          </div>
        </div>
      )}
    </div>
  )
}
