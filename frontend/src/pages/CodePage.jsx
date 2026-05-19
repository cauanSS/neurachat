import { useState, useRef, useEffect, useCallback } from "react"
import { useAuthStore } from "../store/authStore"
import { sendMessage } from "../services/api"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import { Send, Download, Play, Folder, File, ChevronRight, Copy, Trash2, Plus } from "lucide-react"
import toast from "react-hot-toast"
import JSZip from "jszip"

export default function CodePage() {
  const { user } = useAuthStore()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState({}) // {path: content}
  const [selectedFile, setSelectedFile] = useState(null)
  const [editingFile, setEditingFile] = useState(null)
  const [selectedCode, setSelectedCode] = useState("")
  const [language, setLanguage] = useState("python")
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, loading])

  const parseFilesFromResponse = (text) => {
    const newFiles = {}
    // Tenta extrair blocos de codigo com nome de arquivo
    const fileBlockRegex = /```(\w+)?\s*\n(?:\/\/ ([^\n]+)\n|# ([^\n]+)\n)?([\s\S]*?)```/g
    let match
    while ((match = fileBlockRegex.exec(text)) !== null) {
      const lang = match[1] || "txt"
      const fileName = match[2] || match[3]
      const content = match[4]
      if (fileName && content) {
        newFiles[fileName] = content.trim()
      }
    }

    // Tenta extrair JSON de estrutura de projeto
    const jsonMatch = text.match(/```json\s*([\s\S]*?)```/)
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1])
        if (parsed.files) {
          parsed.files.forEach((f) => {
            newFiles[f.path] = f.content
          })
        }
      } catch {}
    }

    return newFiles
  }

  const handleSend = useCallback(async () => {
    if (!input.trim()) return
    const userMsg = { role: "user", content: input }
    const updatedMsgs = [...messages, userMsg]
    setMessages(updatedMsgs)
    setInput("")
    setLoading(true)

    try {
      const apiMsgs = updatedMsgs.map((m) => ({ role: m.role, content: m.content }))
      const res = await sendMessage(apiMsgs, { mode: "code", userId: user?.uid })

      const aiMsg = { role: "assistant", content: res.response }
      setMessages((prev) => [...prev, aiMsg])

      // Extrai arquivos da resposta
      const extracted = parseFilesFromResponse(res.response)
      if (Object.keys(extracted).length > 0) {
        setFiles((prev) => ({ ...prev, ...extracted }))
        const first = Object.keys(extracted)[0]
        setSelectedFile(first)
        toast.success(`${Object.keys(extracted).length} arquivo(s) criado(s)!`)
      }
    } catch {
      toast.error("Erro ao conectar com a IA")
    } finally {
      setLoading(false)
    }
  }, [input, messages, user])

  const handleAnalyzeSelection = async () => {
    if (!selectedCode.trim()) {
      toast("Selecione algum codigo primeiro")
      return
    }
    const prompt = `Analise este codigo e explique o que faz, problemas e melhorias:\n\`\`\`\n${selectedCode}\n\`\`\``
    setInput(prompt)
  }

  const handleDownloadZip = async () => {
    if (Object.keys(files).length === 0) {
      toast.error("Nenhum arquivo para baixar")
      return
    }
    const zip = new JSZip()
    Object.entries(files).forEach(([path, content]) => {
      zip.file(path, content)
    })
    const blob = await zip.generateAsync({ type: "blob" })
    const a = document.createElement("a")
    a.href = URL.createObjectURL(blob)
    a.download = "neurachat_project.zip"
    a.click()
    toast.success("ZIP baixado!")
  }

  const addNewFile = () => {
    const name = prompt("Nome do arquivo (ex: src/index.js):")
    if (name) {
      setFiles((prev) => ({ ...prev, [name]: "// Novo arquivo" }))
      setSelectedFile(name)
    }
  }

  const deleteFile = (path) => {
    setFiles((prev) => {
      const copy = { ...prev }
      delete copy[path]
      return copy
    })
    if (selectedFile === path) setSelectedFile(null)
  }

  const getLanguageFromPath = (path) => {
    const ext = path?.split(".").pop()
    const map = { js: "javascript", jsx: "jsx", ts: "typescript", tsx: "tsx", py: "python", html: "html", css: "css", json: "json", md: "markdown", ps1: "powershell", sh: "bash" }
    return map[ext] || "text"
  }

  const LANGUAGES = ["python", "javascript", "typescript", "java", "cpp", "csharp", "html", "css", "json", "bash", "powershell", "rust", "go", "php"]

  return (
    <div className="flex h-full bg-gray-900">
      {/* LEFT - Chat */}
      <div className="w-[45%] flex flex-col border-r border-gray-700">
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-700 bg-gray-800/50">
          <h2 className="font-semibold text-white text-sm">NeuraCode - Assistente de Codigo</h2>
          <div className="flex items-center gap-2 mt-1">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-gray-700 text-gray-200 text-xs rounded-lg px-2 py-1 border border-gray-600 outline-none"
            >
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <span className="text-xs text-gray-400">Linguagem principal</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <p className="text-sm">Peca para criar codigo, projetos ou analise trechos.</p>
              <p className="text-xs mt-1 text-gray-600">Dica: selecione codigo no editor e clique "Analisar selecao"</p>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[90%] rounded-xl px-3 py-2 text-sm ${m.role === "user" ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-100"}`}>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed">{m.content}</pre>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-800 rounded-xl px-3 py-2 flex gap-1">
                {[0, 150, 300].map((d) => <span key={d} className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick actions */}
        <div className="px-3 py-1 flex gap-1 flex-wrap">
          <button onClick={handleAnalyzeSelection} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded-lg transition-all">
            Analisar selecao
          </button>
          <button onClick={() => setInput("Crie um projeto completo em " + language)} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded-lg transition-all">
            Criar projeto
          </button>
          <button onClick={() => setInput("Revise e melhore o codigo")} className="text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 px-2 py-1 rounded-lg transition-all">
            Revisar codigo
          </button>
        </div>

        {/* Input */}
        <div className="p-3">
          <div className="flex gap-2 bg-gray-800 rounded-xl p-2 border border-gray-700 focus-within:border-indigo-500">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              placeholder="Descreva o que quer criar..."
              className="flex-1 bg-transparent text-white text-sm resize-none outline-none placeholder-gray-500 max-h-24"
              rows={2}
              disabled={loading}
            />
            <button onClick={handleSend} disabled={loading || !input.trim()} className="p-2 bg-indigo-600 rounded-lg text-white hover:bg-indigo-500 disabled:opacity-40 transition-all self-end">
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT - Editor/Explorer */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700 bg-gray-800/50">
          <div className="flex items-center gap-2">
            <Folder size={14} className="text-indigo-400" />
            <span className="text-xs text-gray-300 font-medium">Explorador de Arquivos</span>
            <span className="text-xs text-gray-500">({Object.keys(files).length} arquivos)</span>
          </div>
          <div className="flex gap-1">
            <button onClick={addNewFile} className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 transition-all" title="Novo arquivo">
              <Plus size={13} />
            </button>
            <button onClick={handleDownloadZip} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white text-xs font-medium transition-all">
              <Download size={13} /> Baixar ZIP
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* File tree */}
          <div className="w-44 border-r border-gray-700 overflow-y-auto bg-gray-900/50">
            {Object.keys(files).length === 0 ? (
              <p className="text-xs text-gray-600 p-3 text-center">Nenhum arquivo ainda. Peca a IA para criar!</p>
            ) : (
              Object.keys(files).sort().map((path) => (
                <div
                  key={path}
                  className={`flex items-center gap-1 px-2 py-1.5 cursor-pointer group text-xs ${selectedFile === path ? "bg-indigo-600/30 text-white" : "text-gray-400 hover:bg-gray-800"}`}
                  onClick={() => setSelectedFile(path)}
                >
                  <ChevronRight size={10} className="flex-shrink-0" />
                  <File size={11} className="flex-shrink-0 text-indigo-400" />
                  <span className="truncate flex-1">{path.split("/").pop()}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteFile(path) }}
                    className="opacity-0 group-hover:opacity-100 hover:text-red-400 transition-all"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Code viewer */}
          <div className="flex-1 overflow-auto relative">
            {selectedFile && files[selectedFile] ? (
              <>
                <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800/50 border-b border-gray-700 sticky top-0">
                  <span className="text-xs text-gray-300">{selectedFile}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(files[selectedFile])
                        toast.success("Copiado!")
                      }}
                      className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-all"
                    >
                      <Copy size={12} />
                    </button>
                  </div>
                </div>
                <div
                  onMouseUp={() => {
                    const sel = window.getSelection()?.toString()
                    if (sel) setSelectedCode(sel)
                  }}
                >
                  <SyntaxHighlighter
                    style={oneDark}
                    language={getLanguageFromPath(selectedFile)}
                    showLineNumbers
                    customStyle={{ margin: 0, borderRadius: 0, minHeight: "100%", fontSize: "0.75rem" }}
                  >
                    {files[selectedFile]}
                  </SyntaxHighlighter>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-600 text-sm">
                Selecione um arquivo para visualizar
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}