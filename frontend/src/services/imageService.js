import api from './api'
import { useAuthStore } from '../store/authStore'

export async function generateImage(prompt) {
  const token = useAuthStore.getState().token
  const { data } = await api.post('/image/generate', { prompt }, {
    headers: { Authorization: `Bearer ${token}` }
  })
  return data.url
}
