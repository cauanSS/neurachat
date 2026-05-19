import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useProjectStore } from '../store/projectStore'
import { auth } from '../firebase/config'
import { signOut } from 'firebase/auth'
import { useState, useEffect } from 'react'

const STORAGE_KEY = 'neurachat-history'

const navItems = [
  { icon: '🏠', label: 'Início', path: '/' },
  { icon: '📁', label: 'Projetos', path: '/projects' },
  { icon: '{ }', label: 'Código', path: '/code', code: true },
  { icon: '⚙️', label: 'Config', path: '/settings' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { user, logout } = useAuthStore()
  const { activeProject } = useProjectStore()
  const [collapsed, setCollapsed] = useState(false)
  const [chats, setChats] = useState([])
  const [showHistory, setShowHistory] = useState(true)

  useEffect(() => { loadChats() }, [pathname])

  function loadChats() {
    try {
      setChats(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]').slice(0, 20))
    } catch {
      setChats([])
    }
  }

  function deleteChat(e, id) {
    e.stopPropagation()
    const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      .filter(c => c.id !== id)

    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
    loadChats()

    if (pathname.includes(id)) navigate('/')
  }

  async function handleLogout() {
    await signOut(auth)
    logout()
    navigate('/login')
  }

  return (
    <aside>
      {/* resto do seu código permanece igual */}
    </aside>
  )
}