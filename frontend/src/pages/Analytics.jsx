import { useEffect, useState } from 'react'
import axios from 'axios'
import { Bar } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

export default function Analytics(){
  const [stats, setStats] = useState([])
  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem('token')
        const { data } = await axios.get(import.meta.env.VITE_API_URL + '/api/admin/stats', {
          headers: { Authorization: `Bearer ${token}` }
        })
        setStats(data.bySource || [])
      } catch {}
    })()
  }, [])

  const labels = stats.map(s=>s._id)
  const data = {
    labels,
    datasets: [{ label: 'Jobs by Source', data: stats.map(s=>s.count), backgroundColor: 'rgba(59,130,246,0.5)' }]
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Analytics Dashboard</h1>
      <Bar data={data} />
    </div>
  )
}
