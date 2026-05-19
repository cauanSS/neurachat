import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 60000,
})

// Adiciona token de autenticacao automaticamente
api.interceptors.request.use(async (config) => {
  try {
    const { auth } = await import('../firebase/config')
    const user = auth.currentUser
    if (user) {
      const token = await user.getIdToken()
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch (e) {}
  return config
})

// Chat
export const sendMessage = async (messages, options = {}) => {
  const { data } = await api.post('/api/chat/message', {
    messages,
    mode: options.mode || 'chat',
    project_context: options.projectContext || null,
    search_web: options.searchWeb || false,
    user_id: options.userId || null,
  })
  return data
}

// Imagem
export const generateImage = async (prompt, options = {}) => {
  const { data } = await api.post('/api/chat/image', {
    prompt,
    width: options.width || 1024,
    height: options.height || 1024,
    style: options.style || 'realistic',
  })
  return data
}

// Documento
export const createDocument = async (type, title, prompt, userId = null) => {
  const { data } = await api.post('/api/document/create', {
    type, title, prompt, user_id: userId
  })
  return data
}

export default api