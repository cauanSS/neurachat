import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useProjectStore } from '../store/projectStore'
import MainLayout from '../components/layout/MainLayout'

const suggestions = [
  { icon: '🌐', text: 'Pesquise algo na internet para mim', mode: 'chat' },
  { icon: '🎨', text: 'Crie uma imagem de uma cidade futurista', mode: 'chat' },
  { icon: '🐍', text: 'Escreva um script Python para renomear arquivos', mode: 'code' },
  { icon: '📊', text: 'Explique machine learning de forma simples', mode: 'chat' },
  { icon: '⚛️', text: 'Crie um componente React de carrinho de compras', mode: 'code' },
  { icon: '✍️', text: 'Escreva um e-mail profissional de apresentação', mode: 'chat' },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { activeProject } = useProjectStore()
  const firstName = user?.name?.split(' ')[0] || 'usuário'

  return (
    <MainLayout>
      <div style={{
        flex: 1, overflowY: 'auto',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px',
        fontFamily: "'Sora', sans-serif",
      }}>
        {/* Saudação */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>⚡</div>
          <h1 style={{
            fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: '700',
            color: '#fff', margin: '0 0 12px',
            letterSpacing: '-0.5px',
          }}>
            Olá, {firstName}!
          </h1>
          <p style={{ color: '#6b7280', fontSize: '16px', maxWidth: '400px' }}>
            {activeProject
              ? `Trabalhando no projeto: ${activeProject.name} · ${activeProject.niche}`
              : 'O que posso fazer por você hoje?'}
          </p>
        </div>

        {/* Sugestões */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: '12px',
          width: '100%', maxWidth: '700px',
          marginBottom: '40px',
        }}>
          {suggestions.map((s, i) => (
            <button key={i}
              onClick={() => navigate(s.mode === 'code' ? '/code' : '/chat/new', { state: { prompt: s.text } })}
              style={{
                padding: '16px', textAlign: 'left',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '14px', cursor: 'pointer',
                color: '#d1d5db', fontSize: '14px',
                display: 'flex', alignItems: 'flex-start', gap: '12px',
                transition: 'all 0.2s',
                fontFamily: "'Sora', sans-serif",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(74,110,245,0.08)'
                e.currentTarget.style.borderColor = 'rgba(74,110,245,0.25)'
                e.currentTarget.style.color = '#e8eaf6'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                e.currentTarget.style.color = '#d1d5db'
              }}
            >
              <span style={{ fontSize: '20px', flexShrink: 0 }}>{s.icon}</span>
              <span style={{ lineHeight: '1.4' }}>{s.text}</span>
            </button>
          ))}
        </div>

        {/* Ações rápidas */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => navigate('/chat/new')} style={btnStyle('#4a6ef5')}>
            💬 Novo Chat
          </button>
          <button onClick={() => navigate('/code')} style={btnStyle('#1e2440')}>
            {'{ }'} Modo Código
          </button>
          <button onClick={() => navigate('/projects')} style={btnStyle('#1e2440')}>
            📁 Meus Projetos
          </button>
        </div>
      </div>
    </MainLayout>
  )
}

function btnStyle(bg) {
  return {
    padding: '12px 24px',
    background: bg,
    border: `1px solid ${bg === '#4a6ef5' ? '#4a6ef5' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '12px', cursor: 'pointer',
    color: '#fff', fontSize: '14px', fontWeight: '500',
    fontFamily: "'Sora', sans-serif",
    transition: 'opacity 0.2s',
  }
}