import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useProjectStore = create(persist(
  (set, get) => ({
    projects: [],
    activeProject: null,
    addProject: (project) => set(s => ({ projects: [...s.projects, project] })),
    setActive: (id) => set(s => ({ activeProject: s.projects.find(p => p.id === id) || null })),
    removeProject: (id) => set(s => ({ projects: s.projects.filter(p => p.id !== id) })),
  }),
  { name: 'neurachat-projects' }
))
