// ===================== ProjectsPage.jsx =====================
// Cole em: frontend/src/pages/ProjectsPage.jsx

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import { useProjectStore } from '../store/projectStore'
import { v4 as uuidv4 } from 'uuid'
import toast from 'react-hot-toast'

const NICHES = ['Tecnologia', 'Marketing', 'Educação', 'Saúde', 'Finanças', 'Arte & Design', 'Jurídico', 'E-commerce', 'Outro']

export default function ProjectsPage() {
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [niche, setNiche] = useState('')
  const [customNiche, setCustomNiche] = useState('')
  const { projects, addProject, setActive, removeProject, activeProject } = useProjectStore()
  const navigate = useNavigate()

  function handleCreate() {
    if (!name.trim() || !niche) return toast.error('Preencha nome e nicho')
    const finalNiche = niche === 'Outro' ? customNiche : niche
    if (niche === 'Outro' && !customNiche.trim()) return toast.error('Descreva o nicho')
    addProject({ id: uuidv4(), name: name.trim(), niche: finalNiche, createdAt: new Date().toISOString() })
    toast.success(`Projeto "${name}" criado!`)
    setName(''); setNiche(''); setCustomNiche('')
    setShowModal(false)
  }

  return (
    <MainLayout>
      <div style={{ padding: '32px', fontFamily: "'Sora', sans-serif", overflowY: 'auto', height: '100%' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <div>
            <h1 style={{ color: '#fff', fontSize: '24px', fontWeight: '700', margin: '0 0 4px' }}>Meus Projetos</h1>
            <p style={{ color: '#6b7280', fontSize: '14px', margin: 0 }}>Chats privados com foco em um nicho específico</p>
          </div>
          <button onClick={() => setShowModal(true)} style={{
            padding: '10px 20px', background: '#4a6ef5', border: 'none',
            borderRadius: '12px', color: '#fff', fontSize: '14px', fontWeight: '500',
            cursor: 'pointer', fontFamily: "'Sora', sans-serif",
          }}>+ Novo Projeto</button>
        </div>

        {/* Lista */}
        {projects.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#4b5563', marginTop: '80px' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>📁</div>
            <p style={{ fontSize: '16px', color: '#6b7280' }}>Nenhum projeto criado ainda</p>
            <p style={{ fontSize: '13px', color: '#374151' }}>Crie um projeto para ter um chat especializado em um nicho</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {projects.map(p => (
              <div key={p.id} style={{
                padding: '20px',
                background: activeProject?.id === p.id ? 'rgba(74,110,245,0.1)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${activeProject?.id === p.id ? 'rgba(74,110,245,0.3)' : 'rgba(255,255,255,0.08)'}`,
                borderRadius: '16px',
              }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{
                    width: '40px', height: '40px',
                    background: 'linear-gradient(135deg, #4a6ef5, #6c8fff)',
                    borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
                  }}>📁</div>
                  {activeProject?.id === p.id && (
                    <span style={{ fontSize: '10px', padding: '2px 8px', background: 'rgba(74,110,245,0.2)', color: '#6c8fff', borderRadius: '6px', fontWeight: '600' }}>ATIVO</span>
                  )}
                </div>
                <h3 style={{ color: '#e8eaf6', fontSize: '16px', fontWeight: '600', margin: '0 0 4px' }}>{p.name}</h3>
                <p style={{ color: '#6b7280', fontSize: '13px', margin: '0 0 16px' }}>{p.niche}</p>
                <p style={{ color: '#374151', fontSize: '11px', margin: '0 0 16px' }}>
                  Criado em {new Date(p.createdAt).toLocaleDateString('pt-BR')}
                </p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => { setActive(p.id); navigate('/chat/new') }} style={{
                    flex: 1, padding: '8px', background: '#4a6ef5', border: 'none',
                    borderRadius: '8px', color: '#fff', fontSize: '12px', cursor: 'pointer', fontFamily: "'Sora', sans-serif",
                  }}>Abrir Chat</button>
                  <button onClick={() => { setActive(p.id); toast.success(`Projeto "${p.name}" ativado`) }} style={{
                    padding: '8px 12px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px', color: '#9ca3af', fontSize: '12px', cursor: 'pointer', fontFamily: "'Sora', sans-serif",
                  }}>Ativar</button>
                  <button onClick={() => { removeProject(p.id); toast.success('Projeto removido') }} style={{
                    padding: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: '8px', color: '#ef4444', fontSize: '12px', cursor: 'pointer',
                  }}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }} onClick={() => setShowModal(false)}>
            <div onClick={e => e.stopPropagation()} style={{
              background: '#161a2e', border: '1px solid rgba(74,110,245,0.2)',
              borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '440px',
              margin: '0 16px',
            }}>
              <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: '700', marginBottom: '24px' }}>Novo Projeto</h2>

              <label style={{ color: '#9ca3af', fontSize: '13px', fontWeight: '500' }}>Nome do projeto</label>
              <input
                value={name} onChange={e => setName(e.target.value)}
                placeholder="Ex: Blog de tecnologia"
                style={{
                  width: '100%', marginTop: '6px', marginBottom: '16px',
                  padding: '12px', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                  color: '#e8eaf6', fontSize: '14px', outline: 'none',
                  fontFamily: "'Sora', sans-serif", boxSizing: 'border-box',
                }}
              />

              <label style={{ color: '#9ca3af', fontSize: '13px', fontWeight: '500' }}>Nicho / Área</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px', marginBottom: '16px' }}>
                {NICHES.map(n => (
                  <button key={n} onClick={() => setNiche(n)} style={{
                    padding: '6px 14px', fontSize: '13px',
                    background: niche === n ? 'rgba(74,110,245,0.3)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${niche === n ? 'rgba(74,110,245,0.5)' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '8px', cursor: 'pointer',
                    color: niche === n ? '#6c8fff' : '#9ca3af',
                    fontFamily: "'Sora', sans-serif",
                  }}>{n}</button>
                ))}
              </div>

              {niche === 'Outro' && (
                <input
                  value={customNiche} onChange={e => setCustomNiche(e.target.value)}
                  placeholder="Descreva o nicho..."
                  style={{
                    width: '100%', marginBottom: '16px',
                    padding: '12px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                    color: '#e8eaf6', fontSize: '14px', outline: 'none',
                    fontFamily: "'Sora', sans-serif", boxSizing: 'border-box',
                  }}
                />
              )}

              <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                <button onClick={() => setShowModal(false)} style={{
                  flex: 1, padding: '12px', background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
                  color: '#9ca3af', cursor: 'pointer', fontFamily: "'Sora', sans-serif",
                }}>Cancelar</button>
                <button onClick={handleCreate} style={{
                  flex: 1, padding: '12px', background: '#4a6ef5', border: 'none',
                  borderRadius: '10px', color: '#fff', fontWeight: '600', cursor: 'pointer',
                  fontFamily: "'Sora', sans-serif",
                }}>Criar Projeto</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  )
}