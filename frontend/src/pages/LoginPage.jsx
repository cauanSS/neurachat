import { useState, useEffect } from 'react'
import { auth, googleProvider, githubProvider } from '../firebase/config'
import { signInWithPopup, signInWithRedirect, getRedirectResult } from 'firebase/auth'

export default function LoginPage({ onLogin }) {
  const [loading, setLoading] = useState(null) // 'google' | 'github' | null
  const [error, setError] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setVisible(true), 50)
    // Handle redirect result (fallback when popup was blocked)
    getRedirectResult(auth)
      .then(result => { if (result?.user) onLogin(result.user) })
      .catch(() => {})
  }, [])

  const handleLogin = async (provider, name) => {
    if (loading) return
    setLoading(name)
    setError('')
    try {
      const result = await signInWithPopup(auth, provider)
      onLogin(result.user)
    } catch (err) {
      if (err.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, provider)
      } else if (['auth/cancelled-popup-request', 'auth/popup-closed-by-user'].includes(err.code)) {
        // User cancelled - no error
      } else {
        setError(err.message?.replace('Firebase: ', '').replace(/\(.*\)/, '').trim() || 'Erro ao fazer login')
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#050810',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Sora', 'DM Sans', sans-serif",
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Animated gradient mesh background */}
      <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
        <div style={{
          position:'absolute', top:'-20%', left:'-10%', width:'60%', height:'60%',
          background:'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 65%)',
          animation:'float1 8s ease-in-out infinite',
        }}/>
        <div style={{
          position:'absolute', bottom:'-10%', right:'-10%', width:'55%', height:'55%',
          background:'radial-gradient(circle, rgba(168,85,247,0.14) 0%, transparent 65%)',
          animation:'float2 10s ease-in-out infinite',
        }}/>
        <div style={{
          position:'absolute', top:'40%', left:'55%', width:'40%', height:'40%',
          background:'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 65%)',
          animation:'float1 12s ease-in-out infinite 3s',
        }}/>
        {/* Grid lines */}
        <div style={{
          position:'absolute', inset:0,
          backgroundImage:`linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)`,
          backgroundSize:'48px 48px',
        }}/>
      </div>

      <div style={{
        width:'100%', maxWidth:420, padding:'0 24px', position:'relative', zIndex:10,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0) scale(1)' : 'translateY(32px) scale(0.97)',
        transition: 'opacity 0.6s cubic-bezier(0.22,1,0.36,1), transform 0.6s cubic-bezier(0.22,1,0.36,1)',
      }}>
        {/* Logo area */}
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{
            width:80, height:80, borderRadius:24, margin:'0 auto 20px',
            background:'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #A78BFA 100%)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:36, boxShadow:'0 0 60px rgba(99,102,241,0.5), 0 0 120px rgba(99,102,241,0.2)',
            animation:'glow 3s ease-in-out infinite',
          }}>⚡</div>
          <h1 style={{
            margin:'0 0 8px', fontSize:38, fontWeight:800, letterSpacing:'-1.5px',
            background:'linear-gradient(135deg, #fff 30%, #a5b4fc 70%, #c4b5fd)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          }}>NeuraChat</h1>
          <p style={{ margin:0, color:'#475569', fontSize:15, fontWeight:400 }}>
            Inteligência artificial de próxima geração
          </p>
        </div>

        {/* Card */}
        <div style={{
          background:'rgba(255,255,255,0.03)',
          border:'1px solid rgba(255,255,255,0.07)',
          borderRadius:28, padding:'32px 28px',
          backdropFilter:'blur(24px)',
          boxShadow:'0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)',
        }}>
          <p style={{
            textAlign:'center', color:'#64748B', fontSize:14,
            margin:'0 0 24px', letterSpacing:'0.01em',
          }}>
            Faça login para continuar
          </p>

          {/* Google */}
          <LoginButton
            onClick={() => handleLogin(googleProvider, 'google')}
            loading={loading === 'google'}
            disabled={!!loading}
            icon={<GoogleIcon />}
            label="Continuar com Google"
          />

          {/* GitHub */}
          <LoginButton
            onClick={() => handleLogin(githubProvider, 'github')}
            loading={loading === 'github'}
            disabled={!!loading}
            icon={<GitHubIcon />}
            label="Continuar com GitHub"
            style={{ marginTop:10 }}
          />

          {error && (
            <div style={{
              marginTop:16, padding:'12px 16px',
              background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.25)',
              borderRadius:12, color:'#FCA5A5', fontSize:13, lineHeight:1.5,
            }}>
              ⚠️ {error}
            </div>
          )}
        </div>

        <p style={{ textAlign:'center', color:'#1E293B', fontSize:12, marginTop:20 }}>
          Ao continuar, você aceita os Termos de Uso e Política de Privacidade
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
        @keyframes float1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(30px,-20px) scale(1.05)} }
        @keyframes float2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-20px,30px) scale(0.95)} }
        @keyframes glow { 0%,100%{box-shadow:0 0 60px rgba(99,102,241,0.5),0 0 120px rgba(99,102,241,0.2)} 50%{box-shadow:0 0 80px rgba(139,92,246,0.7),0 0 150px rgba(139,92,246,0.3)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        * { box-sizing:border-box; }
      `}</style>
    </div>
  )
}

function LoginButton({ onClick, loading, disabled, icon, label, style = {} }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width:'100%', padding:'14px 20px',
        background: hovered && !disabled ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
        border: hovered && !disabled ? '1px solid rgba(255,255,255,0.15)' : '1px solid rgba(255,255,255,0.08)',
        borderRadius:14, color:'#E2E8F0',
        fontSize:15, fontWeight:600,
        display:'flex', alignItems:'center', justifyContent:'center', gap:12,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition:'all 0.2s ease',
        transform: hovered && !disabled ? 'translateY(-1px)' : 'none',
        boxShadow: hovered && !disabled ? '0 8px 24px rgba(0,0,0,0.3)' : 'none',
        fontFamily:'inherit', opacity: disabled && !loading ? 0.6 : 1,
        ...style,
      }}
    >
      {loading ? (
        <div style={{ width:20, height:20, border:'2px solid rgba(255,255,255,0.2)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}/>
      ) : icon}
      {loading ? 'Entrando...' : label}
    </button>
  )
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}