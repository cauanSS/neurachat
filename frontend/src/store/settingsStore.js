import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSettingsStore = create(persist(
  (set) => ({
    voice: 'default',          // voz selecionada
    speakResponses: true,      // IA fala as respostas
    theme: 'dark',
    language: 'pt-BR',
    setVoice: (v) => set({ voice: v }),
    setSpeakResponses: (v) => set({ speakResponses: v }),
    setTheme: (t) => set({ theme: t }),
  }),
  { name: 'neurachat-settings' }
))
