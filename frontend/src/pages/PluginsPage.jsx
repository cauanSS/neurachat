import { useState } from "react"
import { Package, Check, Star, Zap, Brain, Globe, Image, Code2, FileText, Lock } from "lucide-react"
import toast from "react-hot-toast"

const PLUGINS = [
  {
    id: "web-search",
    name: "Busca Web Avancada",
    desc: "Acesso a resultados de busca em tempo real para respostas mais precisas.",
    icon: Globe,
    color: "from-blue-500 to-cyan-500",
    installed: true,
    free: true,
    rating: 4.9,
  },
  {
    id: "image-gen",
    name: "Geracao de Imagens",
    desc: "Crie imagens profissionais e realistas com IA de ultima geracao.",
    icon: Image,
    color: "from-purple-500 to-pink-500",
    installed: true,
    free: true,
    rating: 4.8,
  },
  {
    id: "code-expert",
    name: "Code Expert Pro",
    desc: "Analise avancada de codigo, debugging e sugestoes de arquitetura.",
    icon: Code2,
    color: "from-green-500 to-emerald-500",
    installed: true,
    free: true,
    rating: 4.9,
  },
  {
    id: "doc-gen",
    name: "Document Generator",
    desc: "Crie slides, planilhas, scripts PowerShell e documentos com IA.",
    icon: FileText,
    color: "from-orange-500 to-amber-500",
    installed: true,
    free: true,
    rating: 4.7,
  },
  {
    id: "memory-ai",
    name: "Memoria Adaptativa",
    desc: "A IA aprende suas preferencias e adapta respostas ao seu estilo.",
    icon: Brain,
    color: "from-indigo-500 to-violet-500",
    installed: true,
    free: true,
    rating: 4.6,
  },
  {
    id: "voice-pro",
    name: "Voice Pro",
    desc: "Vozes premium de alta qualidade com emocoes e sotaques.",
    icon: Zap,
    color: "from-yellow-500 to-orange-500",
    installed: false,
    free: false,
    price: "R$ 9,90/mes",
    rating: 4.8,
  },
  {
    id: "pdf-reader",
    name: "PDF Reader Pro",
    desc: "Analise, resuma e faca perguntas sobre PDFs e documentos.",
    icon: FileText,
    color: "from-red-500 to-rose-500",
    installed: false,
    free: false,
    price: "R$ 14,90/mes",
    rating: 4.7,
  },
  {
    id: "api-connect",
    name: "API Connector",
    desc: "Conecte a IA com suas APIs e sistemas externos.",
    icon: Package,
    color: "from-teal-500 to-cyan-500",
    installed: false,
    free: false,
    price: "R$ 19,90/mes",
    rating: 4.5,
  },
]

export default function PluginsPage() {
  const [installed, setInstalled] = useState(new Set(PLUGINS.filter((p) => p.installed).map((p) => p.id)))

  const toggle = (plugin) => {
    if (!plugin.free) {
      toast("Plugin premium - em breve!", { icon: "🔒" })
      return
    }
    setInstalled((prev) => {
      const next = new Set(prev)
      if (next.has(plugin.id)) {
        next.delete(plugin.id)
        toast(`Plugin "${plugin.name}" desativado`)
      } else {
        next.add(plugin.id)
        toast.success(`Plugin "${plugin.name}" ativado!`)
      }
      return next
    })
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-gray-900 p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white mb-1">Loja de Plugins</h1>
        <p className="text-gray-400 text-sm">Expanda as capacidades da NeuraChat com plugins</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PLUGINS.map((plugin) => {
          const Icon = plugin.icon
          const isInstalled = installed.has(plugin.id)
          return (
            <div
              key={plugin.id}
              className="bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden hover:border-gray-600 transition-all"
            >
              <div className={`h-2 bg-gradient-to-r ${plugin.color}`} />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${plugin.color} flex items-center justify-center`}>
                    <Icon size={20} className="text-white" />
                  </div>
                  <div className="flex items-center gap-1 text-xs text-yellow-400">
                    <Star size={11} fill="currentColor" />
                    {plugin.rating}
                  </div>
                </div>

                <h3 className="font-semibold text-white text-sm mb-1">{plugin.name}</h3>
                <p className="text-gray-400 text-xs mb-4 leading-relaxed">{plugin.desc}</p>

                <div className="flex items-center justify-between">
                  {plugin.free ? (
                    <span className="text-xs text-green-400 font-medium">Gratis</span>
                  ) : (
                    <span className="text-xs text-gray-300 flex items-center gap-1">
                      <Lock size={11} className="text-amber-400" />
                      {plugin.price}
                    </span>
                  )}

                  <button
                    onClick={() => toggle(plugin)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isInstalled
                        ? "bg-indigo-600/20 text-indigo-400 border border-indigo-600/40"
                        : plugin.free
                        ? "bg-indigo-600 text-white hover:bg-indigo-500"
                        : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    }`}
                  >
                    {isInstalled ? <><Check size={12} /> Ativo</> : plugin.free ? "Ativar" : "Comprar"}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}