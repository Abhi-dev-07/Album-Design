import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'

export default function AlbumViewer() {
  const { id } = useParams()
  const [album, setAlbum] = useState(null)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    axios
      .get(`/api/albums/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setAlbum(res.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const handleRevision = async () => {
    if (!comment.trim()) {
      alert('Please add a comment')
      return
    }
    const token = localStorage.getItem('token')
    try {
      await axios.post(
        `/api/albums/${id}/request_revision/`,
        { comment },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setComment('')
      const res = await axios.get(`/api/albums/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setAlbum(res.data)
      alert('Revision request sent!')
    } catch {
      alert('Failed to send revision')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-3xl font-medium text-gray-600 dark:text-gray-300">Loading album...</div>
      </div>
    )
  }

  if (!album) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-3xl text-red-600">Album not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-black py-16 px-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto text-center mb-16">
        <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 dark:from-indigo-400 dark:to-pink-400 mb-4">
          {album.title}
        </h1>
        <p className="text-2xl text-gray-600 dark:text-gray-300">
          {album.is_manual ? 'Manual Design' : 'Automated Layout'} • {album.size} • {album.num_pages} pages
        </p>
      </div>

      {/* Page Thumbnails Gallery */}
      <div className="max-w-7xl mx-auto mb-20">
        <h2 className="text-4xl font-bold text-center text-gray-800 dark:text-white mb-12">Album Preview</h2>
        {album.images && album.images.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {album.images.map((img, index) => (
              <div
                key={img.id}
                className="group relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden transform hover:scale-105 hover:shadow-3xl transition-all duration-500"
              >
                <div className="aspect-w-3 aspect-h-4">
                  <img
                    src={img.file || img.image}
                    alt={`Page ${index + 1}`}
                    className="w-full h-80 object-cover"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end justify-center pb-8">
                  <div className="text-white text-center">
                    <p className="text-3xl font-bold">Page {index + 1}</p>
                    <p className="text-sm mt-2 opacity-80">Click to zoom</p>
                  </div>
                </div>
                <div className="absolute top-4 right-4 bg-white/90 dark:bg-gray-900/90 px-4 py-2 rounded-full text-sm font-semibold text-gray-800 dark:text-white shadow-lg">
                  {index + 1}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-2xl text-gray-500 dark:text-gray-400">No pages added yet</p>
          </div>
        )}
      </div>

      {/* Revision Request Panel */}
      <div className="max-w-4xl mx-auto mb-16">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-10 border border-gray-200 dark:border-gray-700">
          <h2 className="text-4xl font-bold text-gray-800 dark:text-white mb-8 flex items-center">
            <span className="mr-4 text-5xl">✍️</span> Request Revision
          </h2>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Describe the changes or feedback you'd like..."
            className="w-full p-6 text-lg border-2 border-gray-300 dark:border-gray-600 rounded-2xl focus:border-indigo-500 dark:bg-gray-700 dark:text-white outline-none transition-all duration-300 resize-none"
            rows={6}
          />
          <button
            onClick={handleRevision}
            className="mt-8 w-full bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold text-xl py-6 rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
          >
            Send Revision Request
          </button>
        </div>
      </div>

      {/* Revision History Timeline */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-800 dark:text-white mb-12">Revision History</h2>
        {album.revisions && album.revisions.length > 0 ? (
          <div className="space-y-10">
            {album.revisions.map((rev, idx) => (
              <div
                key={rev.id}
                className="relative pl-12 pb-12 last:pb-0"
              >
                {/* Timeline Line */}
                {idx !== album.revisions.length - 1 && (
                  <div className="absolute left-6 top-10 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 to-transparent"></div>
                )}
                {/* Timeline Dot */}
                <div className="absolute left-0 top-4 w-12 h-12 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-xl">{idx + 1}</span>
                </div>
                {/* Revision Card */}
                <div className="ml-8 bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
                  <p className="text-xl text-gray-800 dark:text-gray-200 leading-relaxed">{rev.comment}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
                    {new Date(rev.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-2xl text-gray-500 dark:text-gray-400">No revisions yet</p>
          </div>
        )}
      </div>
    </div>
  )
}