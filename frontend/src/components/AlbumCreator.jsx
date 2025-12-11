import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function AlbumCreator() {
  const [title, setTitle] = useState('')
  const [style, setStyle] = useState('modern')
  const [size, setSize] = useState('12x12')
  const [numPages, setNumPages] = useState(20)
  const [isManual, setIsManual] = useState(true)
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      alert('Please enter an album title')
      return
    }

    setLoading(true)
    const token = localStorage.getItem('token')

    try {
      // Step 1: Create the album
      const albumResponse = await axios.post(
        '/api/albums/',
        {
          title,
          style,
          size,
          num_pages: numPages,
          is_manual: isManual,
          image_count: 62, // default or calculate based on pages
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )

      const albumId = albumResponse.data.id
      alert('Album created successfully!')

      // Step 2: Upload images if any
      if (files.length > 0) {
        const formData = new FormData()
        formData.append('album_id', albumId)
        for (let file of files) {
          formData.append('files', file)
        }

        await axios.post('/api/albums/upload_images/', formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        })
        alert('Images uploaded!')
      }

      // Step 3: If automated, trigger layout generation
      if (!isManual) {
        await axios.post(`/api/albums/${albumId}/generate_auto/`, {}, {
          headers: { Authorization: `Bearer ${token}` },
        })
        alert('Auto layout generation started!')
      }

      navigate(`/album/${albumId}`)
    } catch (err) {
      console.error(err)
      alert('Failed to create album: ' + (err.response?.data?.detail || err.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-bold text-center text-gray-800 dark:text-white mb-12">
          Create New Album
        </h1>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-10 rounded-2xl shadow-2xl">
          <div className="mb-8">
            <label className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3">
              Album Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-5 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl focus:border-indigo-500 dark:bg-gray-700 dark:text-white outline-none transition"
              placeholder="Enter album title"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <label className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3">
                Style
              </label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-5 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl dark:bg-gray-700 dark:text-white"
              >
                <option value="modern">Modern</option>
                <option value="classic">Classic</option>
                <option value="vintage">Vintage</option>
              </select>
            </div>

            <div>
              <label className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3">
                Size
              </label>
              <select
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full px-5 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl dark:bg-gray-700 dark:text-white"
              >
                <option value="10x10">10x10 Square</option>
                <option value="12x12">12x12 Square</option>
                <option value="11x14">11x14 Portrait</option>
                <option value="14x11">14x11 Landscape</option>
              </select>
            </div>
          </div>

          <div className="mb-8">
            <label className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3">
              Number of Pages (excluding covers)
            </label>
            <input
              type="number"
              value={numPages}
              onChange={(e) => setNumPages(parseInt(e.target.value) || 20)}
              className="w-full px-5 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl dark:bg-gray-700 dark:text-white"
              min="16"
              max="40"
              step="2"
            />
          </div>

          <div className="mb-8">
            <label className="flex items-center text-lg font-medium text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={isManual}
                onChange={(e) => setIsManual(e.target.checked)}
                className="w-6 h-6 text-indigo-600 mr-4"
              />
              Manual Design (uncheck for Automated)
            </label>
          </div>

          <div className="mb-10">
            <label className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-3">
              Upload Images (optional)
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(Array.from(e.target.files))}
              className="w-full px-5 py-4 border-2 border-dashed border-gray-400 rounded-xl dark:bg-gray-700"
            />
            {files.length > 0 && (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                {files.length} image(s) selected
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold py-5 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 transition disabled:opacity-70 disabled:cursor-not-allowed text-xl"
          >
            {loading ? 'Creating Album...' : 'Create Album'}
          </button>
        </form>
      </div>
    </div>
  )
}