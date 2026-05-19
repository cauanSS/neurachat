import { useState } from "react"
import { createDocument } from "../services/api"
import { useAuthStore } from "../store/authStore"
import { FileText, Download, Loader, Presentation, Table, Terminal, PenSquare } from "lucide-react"
import toast from "react-hot-toast"

const DOC_TYPES = [
  { type: "slide", label: "Apresentacao", icon: Presentation, desc: "Slides em HTML interativo", color: "from-orange-500 to-red-500" },
  { type: "spreadsheet", label: "Planilha", icon: Table, desc: "Tabela HTML visualizavel", color: "from-green-500 to-emerald-500" },
  { type: "powershell", label: "PowerShell", icon: Terminal, desc: "Script .ps1 executavel", color: "from-blue-500 to-indigo-500" },
  { type: "markdown", label: "Documento", icon: FileText, desc: "Documento .md formatado", color: "from-purple-500 to-pink-500" },
  { type: "csv", label: "CSV", icon: Table, desc: "Dados em formato .csv", color: "from-yellow-500 to-orange-500" },
]

export default function DocumentsPage() {
  const { user } = useAuthStore()
  const [selected, setSelected] = useState(null)
  const [title, setTitle] = useState("")
  const [prompt, setPrompt] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const handleCreate = async () => {
    if (!selected || !title.trim() || !prompt.trim()) {
      toast.error("Preencha todos os campos")
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const data = await createDocument(selected.type, title, prompt, user?.uid)
      setResult(data)
      toast.success("Documento criado!")
    } catch {
      toast.error("Erro ao criar documento")
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!result) return
    const bytes = atob(result.content_b64)
    const arr = new Uint8Array(bytes.length)
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
    const blob = new Blob([arr], { type: result.mime })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = result.filename
    a.click()
  }

  const handlePreview = () => {
    if (!result || result.type === "powershell" || result.type === "csv" || result.type === "markdown") {
      handleDownload()
      return
    }
    const bytes = atob(result.content_b64)
    const arr = new Uint8Array(bytes.length)
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i)
    const blob = new Blob([arr], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    window.open(url, "_blank")
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-gray-900 p-6">
      <h1 className="text-xl font-bold text-white mb-1">Criar Documentos</h1>
      <p className="text-gray-400 text-sm mb-6">A IA gera o conteudo e voce baixa o arquivo</p>

      {/* Type selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        {DOC_TYPES.map((dt) => {
          const Icon = dt.icon
          const isSelected = selected?.type === dt.type
          return (
            <button
              key={dt.type}
              onClick={() => setSelected(dt)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                isSelected
                  ? "border-indigo-500 bg-indigo-600/10"
                  : "border-gray-700 bg-gray-800 hover:border-gray-600"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${dt.color} flex items-center justify-center`}>
                <Icon size={18} className="text-white" />
              </div>
              <span className="text-xs font-medium text-white">{dt.label}</span>
              <span className="text-xs text-gray-500 text-center leading-tight">{dt.desc}</span>
            </button>
          )
        })}
      </div>

      {selected && (
        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 max-w-2xl">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <PenSquare size={16} className="text-indigo-400" />
            Configurar {selected.label}
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Titulo do documento</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Apresentacao de Vendas Q4"
                className="w-full bg-gray-700 text-white text-sm rounded-xl px-4 py-2.5 border border-gray-600 outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            
            <div>
              <label className="text-xs text-gray-400 mb-1 block">O que voce quer no documento?</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  selected.type === "slide"
                    ? "Ex: Apresentacao sobre inteligencia artificial para iniciantes com 6 slides"
                    : selected.type === "powershell"
                    ? "Ex: Script para listar processos e salvar em arquivo de log"
                    : "Descreva o conteudo que voce quer..."
                }
                rows={4}
                className="w-full bg-gray-700 text-white text-sm rounded-xl px-4 py-2.5 border border-gray-600 outline-none focus:border-indigo-500 transition-colors resize-none"
              />
            </div>

            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Loader size={16} className="animate-spin" /> Gerando...</>
              ) : (
                <><FileText size={16} /> Gerar {selected.label}</>
              )}
            </button>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-4 max-w-2xl">
          <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-green-400 font-medium text-sm">Documento criado!</p>
              <p className="text-gray-400 text-xs mt-0.5">{result.filename}</p>
            </div>
            <div className="flex gap-2">
              {(result.type === "slide" || result.type === "spreadsheet") && (
                <button onClick={handlePreview} className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded-lg transition-all">
                  Visualizar
                </button>
              )}
              <button onClick={handleDownload} className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs rounded-lg transition-all">
                <Download size={13} /> Baixar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}