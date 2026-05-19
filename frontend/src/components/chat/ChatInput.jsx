import { useState, useRef, useCallback } from "react"
import { Send, Mic, MicOff, Plus, X, Image, FileText } from "lucide-react"
import toast from "react-hot-toast"

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState("")
  const [recording, setRecording] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [showAttachMenu, setShowAttachMenu] = useState(false)
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const fileRef = useRef(null)
  const textareaRef = useRef(null)

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (!text.trim() && attachments.length === 0) return
    onSend(text.trim(), attachments)
    setText("")
    setAttachments([])
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  // Gravacao de voz via MediaRecorder
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream)
      mediaRef.current = mr
      chunksRef.current = []

      mr.ondataavailable = (e) => chunksRef.current.push(e.data)
      mr.onstop = () => {
        // Tenta usar Web Speech API para transcrever
        stream.getTracks().forEach((t) => t.stop())
        toast("Gravacao finalizada - transcreva via Web Speech API", { icon: "🎤" })
      }

      mr.start()
      setRecording(true)

      // Usa Web Speech API para reconhecimento em tempo real
      if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition
        const sr = new SR()
        sr.lang = "pt-BR"
        sr.continuous = true
        sr.interimResults = true

        sr.onresult = (e) => {
          let transcript = ""
          for (let i = e.resultIndex; i < e.results.length; i++) {
            transcript += e.results[i][0].transcript
          }
          setText(transcript)
        }

        sr.onerror = () => toast.error("Erro no reconhecimento de voz")
        sr.start()
        mediaRef.current.sr = sr
      }
    } catch (e) {
      toast.error("Permissao de microfone negada")
    }
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRef.current) {
      mediaRef.current.stop?.()
      mediaRef.current.sr?.stop?.()
      mediaRef.current = null
    }
    setRecording(false)
  }, [])

  const handleFile = (e) => {
    const files = Array.from(e.target.files || [])
    const newAttachments = files.map((f) => ({
      id: Math.random().toString(36).slice(2),
      name: f.name,
      type: f.type,
      size: f.size,
      url: URL.createObjectURL(f),
    }))
    setAttachments((prev) => [...prev, ...newAttachments])
    setShowAttachMenu(false)
  }

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id))
  }

  return (
    <div className="px-4 pb-4 pt-2 bg-gray-900">
      {/* Attachments preview */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {attachments.map((a) => (
            <div key={a.id} className="flex items-center gap-1.5 bg-gray-700 rounded-lg px-2.5 py-1.5 text-xs text-gray-200">
              <FileText size={12} className="text-indigo-400" />
              <span className="max-w-24 truncate">{a.name}</span>
              <button onClick={() => removeAttachment(a.id)} className="text-gray-400 hover:text-red-400">
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="relative flex items-end gap-2 bg-gray-800 rounded-2xl p-2 border border-gray-700 focus-within:border-indigo-500 transition-colors">
        {/* Attach button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowAttachMenu((v) => !v)}
            className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-700 transition-all"
            title="Adicionar arquivo"
          >
            <Plus size={18} />
          </button>
          {showAttachMenu && (
            <div className="absolute bottom-full left-0 mb-2 bg-gray-700 rounded-xl shadow-lg border border-gray-600 overflow-hidden">
              <button
                onClick={() => { fileRef.current.accept = "image/*"; fileRef.current.click(); }}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-200 hover:bg-gray-600 w-full"
              >
                <Image size={15} className="text-indigo-400" /> Imagem
              </button>
              <button
                onClick={() => { fileRef.current.accept = "*"; fileRef.current.click(); }}
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-200 hover:bg-gray-600 w-full"
              >
                <FileText size={15} className="text-indigo-400" /> Arquivo
              </button>
            </div>
          )}
          <input ref={fileRef} type="file" multiple className="hidden" onChange={handleFile} />
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            e.target.style.height = "auto"
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"
          }}
          onKeyDown={handleKeyDown}
          placeholder={recording ? "Ouvindo..." : "Mensagem... (Shift+Enter para nova linha)"}
          className="flex-1 bg-transparent text-white text-sm resize-none outline-none placeholder-gray-500 py-2 px-1 max-h-32 min-h-9"
          disabled={disabled}
          rows={1}
        />

        {/* Mic button */}
        <button
          type="button"
          onClick={recording ? stopRecording : startRecording}
          className={`p-2 rounded-xl transition-all ${
            recording
              ? "text-red-400 bg-red-400/10 animate-pulse"
              : "text-gray-400 hover:text-white hover:bg-gray-700"
          }`}
          title={recording ? "Parar gravacao" : "Gravar voz"}
        >
          {recording ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        {/* Send button */}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={disabled || (!text.trim() && attachments.length === 0)}
          className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  )
}