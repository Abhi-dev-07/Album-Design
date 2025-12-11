import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = async () => {
    try {
      const res = await axios.post('/api/token/', { username, password })
      localStorage.setItem('token', res.data.access)
      navigate('/')
    } catch (err) {
      alert('Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-2xl w-96">
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800 dark:text-white">PicEra Login</h2>
        <input className="w-full p-3 border rounded mb-4 dark:bg-gray-700 dark:text-white" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input type="password" className="w-full p-3 border rounded mb-6 dark:bg-gray-700 dark:text-white" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
        <button onClick={handleLogin} className="w-full bg-indigo-600 text-white py-3 rounded hover:bg-indigo-700">Login</button>
      </div>
    </div>
  )
}