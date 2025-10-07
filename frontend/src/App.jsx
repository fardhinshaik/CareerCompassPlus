import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Browse from './pages/Browse.jsx'
import AIRecs from './pages/AIRecs.jsx'
import Analytics from './pages/Analytics.jsx'
import PostJob from './pages/PostJob.jsx'
import Admin from './pages/Admin.jsx'

export default function App(){
  return (
    <div className="min-h-screen">
      <nav className="border-b bg-white">
        <div className="max-w-6xl mx-auto px-4 py-3 flex gap-4 items-center">
          <Link to="/" className="font-bold">CareerCompass+</Link>
          <div className="flex gap-3 text-sm">
            <Link to="/browse">Browse Jobs</Link>
            <Link to="/ai">AI Recs</Link>
            <Link to="/analytics">Analytics</Link>
            <Link to="/post">Post Job</Link>
            <Link to="/admin">Admin</Link>
          </div>
          <div className="ml-auto">
            <Link to="/login" className="px-3 py-1 border rounded">Login</Link>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto p-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/ai" element={<AIRecs />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/post" element={<PostJob />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </div>
  )
}
