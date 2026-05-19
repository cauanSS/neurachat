import { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase/config'
import LoginPage from './pages/LoginPage'
import MainLayout from './components/layout/MainLayout'

export default function App() {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setAuthLoading(false)
    })
    return unsubscribe
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
    setUser(null)
  }

  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#050810',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: 16,
          background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28,
          animation: 'pulse 1.5s ease-in-out infinite',
          boxShadow: '0 0 40px rgba(99,102,241,0.5)',
        }}>⚡</div>
        <div style={{
          width: 40, height: 3, borderRadius: 2,
          background: 'rgba(255,255,255,0.1)',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            background: 'linear-gradient(90deg, #6366F1, #8B5CF6)',
            animation: 'loading 1.2s ease-in-out infinite',
            borderRadius: 2,
          }}/>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.85; }
          }
          @keyframes loading {
            0% { transform: translateX(-100%); width: 100%; }
            50% { transform: translateX(0); width: 100%; }
            100% { transform: translateX(100%); width: 100%; }
          }
        `}</style>
      </div>
    )
  }

  if (!user) {
    return <LoginPage onLogin={setUser} />
  }

  return <MainLayout user={user} onLogout={handleLogout} />
}