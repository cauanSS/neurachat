import { useState, useRef, useEffect, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

const API = 'http://localhost:8000'

export default function ChatPage({ user, project = null }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [speakingId, setSpeakingId] = useState(null)
  const [attachments, setAttachments] = useState([])
  const [dragOver, setDragOver] = useState(false)

  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)
  const utteranceRef = useRef(null)

  // Load chat history from localStorage
  useEffect(() => {
    const chatKey = project ? `chat_${user.uid}_${project.id}` : `chat_${user.uid}_general`
    const saved = localStorage.getItem(chatKey)
    if (saved) {
      try { setMessages(JSON.parse(saved)) } catch {}
    }
  }, [user.uid, project?.id])

  // Save chat history
  useEffect(() => {
    const chatKey = project ? `chat_${user.uid}_${project.id}` : `chat_${user.uid}_general`
    if (messages.length > 0) {
      localStorage.setItem(chatKey, JSON.stringify(messages.slice(-100)))
    }
  }, [messages, user.uid, project?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = useCallback(async (textOverride = null) => {
    const text = textOverride ?? input.trim()
    if (!text && attachments.length === 0) return
    if (loading) return

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      attachments: attachments.map(a => ({ name: a.name, type: a.type, size: a.size })),
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setAttachments([])
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('message', text || 'Analise o(s) arquivo(s) enviado(s)')
      formData.append('user_id', user.uid)
      formData.append('history', JSON.stringify(
        messages.slice(-10).map(m => ({ role: m.role, content: m.content }))
      ))
      if (project) {
        formData.append('project_context', JSON.stringify(project))
      }
      attachments.forEach(a => formData.append('files', a.file))

      const res = await fetch(`${API}/chat/send`, { method: 'POST', body: formData })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || 'Sem resposta',
        image_url: data.image_url,
        timestamp: new Date().toISOString(),
      }])
    } catch (err) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Erro ao conectar com a IA. Verifique se o backend está rodando.\n\n\`\`\`\n${err.message}\n\`\`\``,
        timestamp: new Date().toISOString(),
        isError: true,
      }])
    } finally {
      setLoading(false)
    }
  }, [input, attachments, loading, messages, user.uid, project])

  // Voice input
  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop()
      setIsRecording(false)
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert('Reconhecimento de voz não suportado neste navegador. Use Chrome.')
      return
    }
    const rec = new SpeechRecognition()
    rec.lang = 'pt-BR'
    rec.interimResults = false
    rec.continuous = false
    recognitionRef.current = rec
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setInput(prev => prev + (prev ? ' ' : '') + transcript)
    }
    rec.onend = () => setIsRecording(false)
    rec.onerror = () => setIsRecording(false)
    rec.start()
    setIsRecording(true)
  }

  // Text-to-speech
  const toggleSpeak = (msgId, text) => {
    if (speakingId === msgId) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'pt-BR'
    utterance.rate = 1
    const voices = window.speechSynthesis.getVoices()
    const ptVoice = voices.find(v => v.lang.startsWith('pt'))
    if (ptVoice) utterance.voice = ptVoice
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    utteranceRef.current = utterance
    setSpeakingId(msgId)
    window.speechSynthesis.speak(utterance)
  }

  // File handling
  const handleFiles = (files) => {
    const newAttachments = Array.from(files).map(f => ({
      id: Math.random().toString(36).slice(2),
      file: f, name: f.name, type: f.type, size: f.size,
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
    }))
    setAttachments(prev => [...prev, ...newAttachments])
  }

  const removeAttachment = (id) => {
    setAttachments(prev => {
      const att = prev.find(a => a.id === id)
      if (att?.preview) URL.revokeObjectURL(att.preview)
      return prev.filter(a => a.id !== id)
    })
  }

  // Edit message
  const startEdit = (msg) => {
    setEditingId(msg.id)
    setEditText(msg.content)
  }

  const saveEdit = async (msgId) => {
    if (!editText.trim()) return
    const msgIndex = messages.findIndex(m => m.id === msgId)
    if (msgIndex === -1) return

    // Update the message and remove everything after it
    const updatedMessages = messages.slice(0, msgIndex + 1)
    updatedMessages[msgIndex] = { ...updatedMessages[msgIndex], content: editText, edited: true }
    setMessages(updatedMessages)
    setEditingId(null)

    // Re-send
    const prevMessages = updatedMessages.slice(0, msgIndex)
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('message', editText)
      formData.append('user_id', user.uid)
      formData.append('history', JSON.stringify(prevMessages.slice(-10).map(m => ({ role: m.role, content: m.content }))))
      const res = await fetch(`${API}/chat/send`, { method: 'POST', body: formData })
      const data = await res.json()
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response || 'Sem resposta',
        timestamp: new Date().toISOString(),
      }])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now().toString(), role: 'assistant',
        content: '❌ Erro ao reenviar mensagem.', timestamp: new Date().toISOString(), isError: true,
      }])
    } finally { setLoading(false) }
  }

  const clearHistory = () => {
    if (confirm('Limpar histórico deste chat?')) {
      const chatKey = project ? `chat_${user.uid}_${project.id}` : `chat_${user.uid}_general`
      localStorage.removeItem(chatKey)
      setMessages([])
    }
  }

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: '#070B14', color: '#E2E8F0',
      fontFamily: "'Sora', 'DM Sans', sans-serif",
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(5,8,16,0.8)', backdropFilter: 'blur(12px)',
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#F1F5F9' }}>
            {project ? `📁 ${project.name}` : '💬 Chat'}
          </h2>
          {project?.niche && (
            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748B' }}>
              Nicho: {project.niche}
            </p>
          )}
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearHistory}
            style={{
              background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
              color: '#64748B', borderRadius: 8, padding: '6px 12px',
              fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.borderColor = 'rgba(239,68,68,0.4)'; e.target.style.color = '#F87171' }}
            onMouseLeave={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.color = '#64748B' }}
          >
            🗑 Limpar
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', scrollBehavior: 'smooth' }}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => {
          e.preventDefault(); setDragOver(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        {dragOver && (
          <div style={{
            position: 'fixed', inset: 0, background: 'rgba(99,102,241,0.15)',
            border: '2px dashed #6366F1', zIndex: 100, pointerEvents: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, color: '#a5b4fc',
          }}>
            📎 Solte os arquivos aqui
          </div>
        )}

        {messages.length === 0 && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', height: '100%', gap: 16, opacity: 0.5,
          }}>
            <div style={{ fontSize: 48 }}>⚡</div>
            <p style={{ margin: 0, color: '#64748B', fontSize: 15 }}>
              {project ? `IA focada em: ${project.niche}` : 'Comece uma conversa com a IA'}
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            msg={msg}
            editingId={editingId}
            editText={editText}
            setEditText={setEditText}
            onStartEdit={startEdit}
            onSaveEdit={saveEdit}
            onCancelEdit={() => setEditingId(null)}
            speakingId={speakingId}
            onToggleSpeak={toggleSpeak}
          />
        ))}

        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Attachments preview */}
      {attachments.length > 0 && (
        <div style={{
          padding: '8px 16px', display: 'flex', gap: 8, flexWrap: 'wrap',
          borderTop: '1px solid rgba(255,255,255,0.04)',
          background: 'rgba(99,102,241,0.04)',
        }}>
          {attachments.map(att => (
            <div key={att.id} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.06)', borderRadius: 8,
              padding: '4px 10px', fontSize: 12, color: '#94A3B8',
              border: '1px solid rgba(255,255,255,0.08)',
            }}>
              {att.preview
                ? <img src={att.preview} style={{ width: 24, height: 24, borderRadius: 4, objectFit: 'cover' }} />
                : <span>📎</span>
              }
              <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {att.name}
              </span>
              <button
                onClick={() => removeAttachment(att.id)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '0 2px', fontSize: 14 }}
              >×</button>
            </div>
          ))}
        </div>
      )}

      {/* Input area */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(5,8,16,0.9)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'flex-end', gap: 8,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 16, padding: '8px 8px 8px 16px',
          transition: 'border-color 0.2s',
        }}>
          {/* File attach button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Adicionar arquivo (imagem, PDF, ZIP, etc)"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#475569', fontSize: 20, padding: '4px 6px',
              borderRadius: 8, transition: 'all 0.2s',
              flexShrink: 0, alignSelf: 'flex-end', marginBottom: 2,
            }}
            onMouseEnter={e => { e.target.style.color = '#a5b4fc'; e.target.style.background = 'rgba(99,102,241,0.1)' }}
            onMouseLeave={e => { e.target.style.color = '#475569'; e.target.style.background = 'none' }}
          >
            ＋
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="*/*"
            style={{ display: 'none' }}
            onChange={e => { handleFiles(e.target.files); e.target.value = '' }}
          />

          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                sendMessage()
              }
            }}
            placeholder={project ? `Pergunte sobre ${project.niche}...` : 'Digite sua mensagem... (Enter para enviar, Shift+Enter para nova linha)'}
            rows={1}
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: '#E2E8F0', fontSize: 14, resize: 'none',
              fontFamily: 'inherit', lineHeight: 1.6,
              minHeight: 24, maxHeight: 150, overflowY: 'auto',
            }}
            onInput={e => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 150) + 'px'
            }}
          />

          {/* Voice button */}
          <button
            onClick={toggleRecording}
            title={isRecording ? 'Parar gravação' : 'Gravar voz'}
            style={{
              background: isRecording ? 'rgba(239,68,68,0.15)' : 'none',
              border: 'none', cursor: 'pointer',
              color: isRecording ? '#EF4444' : '#475569',
              fontSize: 18, padding: '6px 8px', borderRadius: 10,
              transition: 'all 0.2s', flexShrink: 0,
              animation: isRecording ? 'pulse 1s ease-in-out infinite' : 'none',
            }}
          >
            {isRecording ? '⏹' : '🎤'}
          </button>

          {/* Send button */}
          <button
            onClick={() => sendMessage()}
            disabled={loading || (!input.trim() && attachments.length === 0)}
            style={{
              background: loading || (!input.trim() && attachments.length === 0)
                ? 'rgba(255,255,255,0.05)'
                : 'linear-gradient(135deg, #6366F1, #8B5CF6)',
              border: 'none', borderRadius: 10, cursor: loading || (!input.trim() && attachments.length === 0) ? 'not-allowed' : 'pointer',
              color: loading || (!input.trim() && attachments.length === 0) ? '#475569' : '#fff',
              fontSize: 16, padding: '8px 14px', flexShrink: 0,
              transition: 'all 0.2s',
              boxShadow: loading || (!input.trim() && attachments.length === 0) ? 'none' : '0 4px 12px rgba(99,102,241,0.4)',
            }}
          >
            {loading ? '⏳' : '↑'}
          </button>
        </div>
        <p style={{ margin: '6px 0 0', fontSize: 11, color: '#1E293B', textAlign: 'center' }}>
          Enter envia • Shift+Enter nova linha • Arraste arquivos para cá
        </p>
      </div>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
      `}</style>
    </div>
  )
}

function MessageBubble({ msg, editingId, editText, setEditText, onStartEdit, onSaveEdit, onCancelEdit, speakingId, onToggleSpeak }) {
  const isUser = msg.role === 'user'
  const isEditing = editingId === msg.id

  return (
    <div style={{
      display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: 16, animation: 'fadeIn 0.3s ease',
    }}>
      {!isUser && (
        <div style={{
          width: 32, height: 32, borderRadius: 10,
          background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 14, flexShrink: 0, marginRight: 8, alignSelf: 'flex-start',
          boxShadow: '0 0 12px rgba(99,102,241,0.3)',
        }}>⚡</div>
      )}

      <div style={{ maxWidth: '75%', minWidth: 0 }}>
        {isEditing ? (
          <div style={{
            background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: 16, padding: 12,
          }}>
            <textarea
              value={editText}
              onChange={e => setEditText(e.target.value)}
              autoFocus
              style={{
                width: '100%', background: 'none', border: 'none', outline: 'none',
                color: '#E2E8F0', fontSize: 14, resize: 'vertical', minHeight: 60,
                fontFamily: 'inherit',
              }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button
                onClick={() => onSaveEdit(msg.id)}
                style={{
                  background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
                  border: 'none', borderRadius: 8, padding: '6px 14px',
                  color: '#fff', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >Salvar</button>
              <button
                onClick={onCancelEdit}
                style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 8, padding: '6px 14px', color: '#94A3B8',
                  fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
                }}
              >Cancelar</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{
              background: isUser
                ? 'linear-gradient(135deg, #6366F1, #7C3AED)'
                : 'rgba(255,255,255,0.04)',
              border: isUser ? 'none' : '1px solid rgba(255,255,255,0.07)',
              borderRadius: isUser ? '20px 20px 6px 20px' : '20px 20px 20px 6px',
              padding: '12px 16px',
              color: isUser ? '#fff' : '#CBD5E1',
              fontSize: 14, lineHeight: 1.6,
              boxShadow: isUser ? '0 4px 16px rgba(99,102,241,0.3)' : 'none',
            }}>
              {isUser ? (
                <p style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{msg.content}</p>
              ) : (
                <div className="prose-dark">
                  <ReactMarkdown
                    components={{
                      code({ node, inline, className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || '')
                        return !inline && match ? (
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ borderRadius: 10, margin: '8px 0', fontSize: 13 }}
                            {...props}
                          >{String(children).replace(/\n$/, '')}</SyntaxHighlighter>
                        ) : (
                          <code style={{
                            background: 'rgba(255,255,255,0.1)', padding: '2px 6px',
                            borderRadius: 4, fontSize: 13, fontFamily: 'monospace',
                          }} {...props}>{children}</code>
                        )
                      }
                    }}
                  >{msg.content}</ReactMarkdown>
                </div>
              )}

              {/* Image if generated */}
              {msg.image_url && (
                <div style={{ marginTop: 12 }}>
                  <img
                    src={msg.image_url}
                    style={{ maxWidth: '100%', borderRadius: 12 }}
                    alt="Imagem gerada"
                  />
                  <a
                    href={msg.image_url}
                    download="neurachat_image.png"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      marginTop: 8, color: '#a5b4fc', fontSize: 12,
                      textDecoration: 'none',
                    }}
                  >
                    ⬇️ Baixar imagem
                  </a>
                </div>
              )}

              {/* Attachments shown */}
              {msg.attachments?.length > 0 && (
                <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {msg.attachments.map((att, i) => (
                    <span key={i} style={{
                      background: 'rgba(255,255,255,0.1)', borderRadius: 6,
                      padding: '2px 8px', fontSize: 11, color: '#94A3B8',
                    }}>📎 {att.name}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Message actions */}
            <div style={{
              display: 'flex', gap: 4, marginTop: 4,
              justifyContent: isUser ? 'flex-end' : 'flex-start',
            }}>
              {isUser && (
                <ActionBtn onClick={() => onStartEdit(msg)} title="Editar mensagem">✏️</ActionBtn>
              )}
              {!isUser && (
                <ActionBtn
                  onClick={() => onToggleSpeak(msg.id, msg.content)}
                  title={speakingId === msg.id ? 'Parar leitura' : 'Ler em voz alta'}
                  active={speakingId === msg.id}
                >
                  {speakingId === msg.id ? '🔇' : '🔊'}
                </ActionBtn>
              )}
              <ActionBtn
                onClick={() => navigator.clipboard.writeText(msg.content)}
                title="Copiar"
              >📋</ActionBtn>
              {msg.edited && <span style={{ fontSize: 10, color: '#475569', padding: '4px 6px' }}>editado</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function ActionBtn({ children, onClick, title, active }) {
  const [hovered, setHovered] = useState(false)
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered || active ? 'rgba(255,255,255,0.08)' : 'transparent',
        border: 'none', borderRadius: 6, padding: '3px 6px',
        cursor: 'pointer', fontSize: 12,
        transition: 'all 0.15s',
        opacity: active ? 1 : 0.6,
      }}
    >{children}</button>
  )
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, animation: 'fadeIn 0.3s ease' }}>
      <div style={{
        width: 32, height: 32, borderRadius: 10,
        background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
      }}>⚡</div>
      <div style={{
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '20px 20px 20px 6px', padding: '14px 18px',
        display: 'flex', gap: 5, alignItems: 'center',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 7, height: 7, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366F1, #8B5CF6)',
            animation: `bounce 1.2s ease-in-out infinite ${i * 0.2}s`,
          }}/>
        ))}
      </div>
      <style>{`
        @keyframes bounce {
          0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-6px)}
        }
      `}</style>
    </div>
  )
}