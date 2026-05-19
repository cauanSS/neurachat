import { useState, useEffect } from 'react'

const PAGES = [
  { id: 'home',     icon: '🏠', label: 'Início'     },
  { id: 'chat',     icon: '💬', label: 'Chat'       },
  { id: 'code',     icon: '⌨️', label: 'Código'     },
  { id: 'projects', icon: '📁', label: 'Projetos'   },
  { id: 'documents',icon: '📄', label: 'Documentos' },
  { id: 'settings', icon: '⚙️', label: 'Ajustes'    },
]

export default function Sidebar({ currentPage, onNavigate, user, onLogout, collapsed, onToggleCollapse }) {
  const [chatHistory, setChatHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [hovered, setHovered] = useState(null)

  useEffect(() => {
    // Load recent chats from localStorage
    const keys = Object.keys(localStorage).filter(k => k.startsWith(`chat_${user.uid}_`))
    const chats = keys.map(key => {
      try {
        const msgs = JSON.parse(localStorage.getItem(key) || '[]')
        const id = key.replace(`chat_${user.uid}_`, '')
        const lastMsg = msgs[msgs.length - 1]
        return {
          id, key,
          title: msgs[0]?.content?.slice(0, 40) || 'Chat sem título',
          lastMessage: lastMsg?.content?.slice(0, 50) || '',
          timestamp: lastMsg?.timestamp || '',
          count: msgs.length,
        }
      } catch { return null }
    }).filter(Boolean).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    setChatHistory(chats)
  }, [user.uid, currentPage])

  const deleteChat = (key, e) => {
    e.stopPropagation()
    if (confirm('Apagar este histórico?')) {
      localStorage.removeItem(key)
      setChatHistory(prev => prev.filter(c => c.key !== key))
    }
  }

  return (
    <div style={{
      width: collapsed ? 64 : 240,
      minHeight: '100vh',
      background: '#080C17',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      overflow: 'hidden',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{
        padding: collapsed ? '20px 0' : '20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        gap: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, boxShadow: '0 0 20px rgba(99,102,241,0.4)',
          }}>⚡</div>
          {!collapsed && (
            <span style={{
              fontSize: 17, fontWeight: 800, color: '#F1F5F9',
              letterSpacing: '-0.5px', whiteSpace: 'nowrap',
              background: 'linear-gradient(135deg, #fff, #a5b4fc)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>NeuraChat</span>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            style={{
              background: 'none', border: 'none', color: '#475569',
              cursor: 'pointer', fontSize: 14, padding: '4px 6px',
              borderRadius: 6, flexShrink: 0,
            }}
          >◀</button>
        )}
      </div>

      {collapsed && (
        <button
          onClick={onToggleCollapse}
          style={{
            background: 'none', border: 'none', color: '#475569',
            cursor: 'pointer', fontSize: 14, padding: '8px',
            margin: '8px auto 0',
          }}
        >▶</button>
      )}

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
        {PAGES.map(page => (
          <NavItem
            key={page.id}
            page={page}
            active={currentPage === page.id}
            collapsed={collapsed}
            hovered={hovered === page.id}
            onHover={setHovered}
            onClick={() => onNavigate(page.id)}
          />
        ))}

        {/* Chat History Toggle */}
        {!collapsed && chatHistory.length > 0 && (
          <div style={{ marginTop: 8 }}>
            <button
              onClick={() => setShowHistory(v => !v)}
              style={{
                width: '100%', background: 'none', border: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '8px 12px', borderRadius: 10, cursor: 'pointer',
                color: '#475569', fontSize: 12, fontFamily: 'inherit',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <span>📝 Histórico ({chatHistory.length})</span>
              <span style={{ transform: showHistory ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', fontSize: 10 }}>▼</span>
            </button>

            {showHistory && (
              <div style={{ marginTop: 4 }}>
                {chatHistory.slice(0, 8).map(chat => (
                  <div
                    key={chat.key}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '6px 10px', borderRadius: 8, cursor: 'pointer',
                      transition: 'all 0.15s', margin: '2px 0',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => onNavigate('chat')}
                  >
                    <span style={{ fontSize: 10 }}>💬</span>
                    <span style={{
                      flex: 1, fontSize: 11, color: '#64748B',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>{chat.title}</span>
                    <button
                      onClick={e => deleteChat(chat.key, e)}
                      style={{
                        background: 'none', border: 'none', color: '#334155',
                        cursor: 'pointer', fontSize: 11, padding: '0 3px',
                        opacity: 0,
                      }}
                      onMouseEnter={e => e.target.style.opacity = 1}
                      onMouseLeave={e => e.target.style.opacity = 0}
                    >🗑</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* User area */}
      <div style={{
        padding: collapsed ? '12px 0' : '12px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        {collapsed ? (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img
              src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=6366F1&color=fff`}
              style={{ width: 36, height: 36, borderRadius: 10, cursor: 'pointer' }}
              onClick={onLogout}
              title={`${user.displayName} - Sair`}
            />
          </div>
        ) : (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 12,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <img
              src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'U')}&background=6366F1&color=fff`}
              style={{ width: 34, height: 34, borderRadius: 9, flexShrink: 0 }}
            />
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <p style={{
                margin: 0, fontSize: 13, fontWeight: 600, color: '#E2E8F0',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{user.displayName || 'Usuário'}</p>
              <p style={{
                margin: 0, fontSize: 11, color: '#475569',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              title="Sair"
              style={{
                background: 'none', border: 'none', color: '#475569',
                cursor: 'pointer', fontSize: 16, padding: '4px',
                borderRadius: 6, flexShrink: 0, transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.target.style.color = '#EF4444'; e.target.style.background = 'rgba(239,68,68,0.1)' }}
              onMouseLeave={e => { e.target.style.color = '#475569'; e.target.style.background = 'none' }}
            >⏻</button>
          </div>
        )}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        nav::-webkit-scrollbar { width: 3px; }
        nav::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
      `}</style>
    </div>
  )
}

function NavItem({ page, active, collapsed, hovered, onHover, onClick }) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => onHover(page.id)}
      onMouseLeave={() => onHover(null)}
      title={collapsed ? page.label : ''}
      style={{
        width: '100%', display: 'flex', alignItems: 'center',
        gap: collapsed ? 0 : 12,
        justifyContent: collapsed ? 'center' : 'flex-start',
        padding: collapsed ? '10px 0' : '10px 12px',
        borderRadius: 12, border: 'none', cursor: 'pointer',
        background: active
          ? 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.15))'
          : hovered ? 'rgba(255,255,255,0.05)' : 'transparent',
        color: active ? '#a5b4fc' : hovered ? '#94A3B8' : '#475569',
        fontSize: collapsed ? 18 : 14,
        fontWeight: active ? 600 : 400,
        transition: 'all 0.2s',
        marginBottom: 2,
        fontFamily: 'inherit',
        borderLeft: active && !collapsed ? '2px solid #6366F1' : '2px solid transparent',
        transform: hovered && !active ? 'translateX(2px)' : 'none',
      }}
    >
      <span style={{ fontSize: collapsed ? 20 : 17, lineHeight: 1 }}>{page.icon}</span>
      {!collapsed && (
        <span style={{
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          letterSpacing: '-0.01em',
        }}>{page.label}</span>
      )}
      {active && !collapsed && (
        <div style={{
          marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%',
          background: '#6366F1', boxShadow: '0 0 8px rgba(99,102,241,0.8)',
        }}/>
      )}
    </button>
  )
}