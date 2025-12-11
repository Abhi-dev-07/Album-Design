import { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { MdDarkMode, MdLightMode } from 'react-icons/md'

export default function Dashboard() {
  const [albums, setAlbums] = useState([])
  const [loading, setLoading] = useState(true)
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  useEffect(() => {
    const token = localStorage.getItem('token')
    axios.get('/api/albums/', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => {
        setAlbums(res.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-2xl">Loading...</div></div>

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black transition-all">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white">My Albums</h1>
          <div className="flex items-center gap-6">
            <button onClick={() => setDarkMode(!darkMode)} className="text-3xl">
              {darkMode ? <MdLightMode className="text-yellow-400" /> : <MdDarkMode />}
            </button>
            <Link to="/create" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-full font-bold text-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition">
              + New Album
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {albums.map(album => (
            <Link key={album.id} to={`/album/${album.id}`} className="group block">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden transform hover:-translate-y-4 transition duration-300">
                <div className="h-64 bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                  <span className="text-8xl font-bold text-white opacity-30">{album.title[0]}</span>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3 group-hover:text-purple-600 transition">
                    {album.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {album.is_manual ? 'Manual' : 'Automated'} • {album.size}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-500 mt-4">
                    {new Date(album.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {albums.length === 0 && (
          <div className="text-center py-20">
            <p className="text-3xl text-gray-500 dark:text-gray-400 mb-8">No albums yet</p>
            <Link to="/create" className="text-purple-600 dark:text-purple-400 text-xl font-bold hover:underline">
              Create your first album →
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}