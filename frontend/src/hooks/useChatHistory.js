// Cole em: frontend/src/hooks/useChatHistory.js
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'

const STORAGE_KEY = 'neurachat-history'

export function useChatHistory(projectId) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [currentChatId, setCurrentChatId] = useState(null)
  const [messages, setMessages] = useState([])

  // Carrega histórico salvo
  useEffect(() => {
    if (id && id !== 'new') {
      const all = getAllChats()
      const chat = all.find(c => c.id === id)
      if (chat) {
        setCurrentChatId(chat.id)
        setMessages(chat.messages)
        return
      }
    }
    // Novo chat
    const newId = uuidv4()
    setCurrentChatId(newId)
    setMessages([])
    if (id === 'new') navigate(`/chat/${newId}`, { replace: true })
  }, [id])

  function getAllChats() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    } catch { return [] }
  }

  function saveChat(msgs) {
    if (!msgs.length) return
    const all = getAllChats()
    const chatId = currentChatId || uuidv4()
    const existing = all.findIndex(c => c.id === chatId)
    const title = msgs.find(m => m.role === 'user')?.content?.slice(0, 40) || 'Nova conversa'
    const entry = {
      id: chatId,
      title,
      projectId: projectId || null,
      messages: msgs,
      updatedAt: new Date().toISOString(),
    }
    if (existing >= 0) all[existing] = entry
    else all.unshift(entry)
    // Mantém máximo de 50 chats
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 50)))
    // Atualiza URL se ainda for /new
    if (window.location.pathname.includes('/new')) {
      navigate(`/chat/${chatId}`, { replace: true })
    }
  }

  function deleteChat(chatId) {
    const all = getAllChats().filter(c => c.id !== chatId)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  }

  return { messages, setMessages, saveChat, deleteChat, currentChatId, getAllChats }
}