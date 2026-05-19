import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

export function useChat(projectId = null) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const token = useAuthStore(s => s.token)

  const send = async (content, mode = 'chat') => {
    const userMsg = { role: 'user', content }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)
    try {
      const { data } = await api.post('/chat', {
        messages: [...messages, userMsg],
        projectId,
        mode,
      }, { headers: { Authorization: `Bearer ${token}` } })
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
      return data.reply
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Erro ao conectar com a IA.' }])
    } finally {
      setLoading(false)
    }
  }

  return { messages, loading, send, setMessages }
}
