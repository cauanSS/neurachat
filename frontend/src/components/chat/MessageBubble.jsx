import { useState, useRef } from "react"
import ReactMarkdown from "react-markdown"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import { Volume2, VolumeX, Edit2, Check, X, Copy, Download, Bot, User } from "lucide-react"
import toast from "react-hot-toast"

export default function MessageBubble({ message, onEdit, onSpeak, isSpeaking }) {
  const isUser = message.role === "user"
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(message.content)
  const textareaRef = useRef(null)

  const handleEdit = () => {
    setEditing(true)
    setTimeout(() => textareaRef.current?.focus(), 50)
  }

  const handleSaveEdit = () => {
    if (editText.trim()) {
      onEdit(message.id, editText)
    }
    setEditing(false)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content)
    toast.success("Copiado!")
  }

  const handleDownloadImage = () => {
    if (!message.image) return
    const link = document.createElement("a")
    link.href = message.image.url
    link.download = `neurachat_image_${Date.now()}.jpg`
    link.target = "_blank"
    link.click()
  }

  const formatTime = (ts) => {
    if (!ts) return ""
    return new Date(ts).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} group mb-1`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
          <Bot size={14} className="text-white" />
        </div>
      )}

      <div className={`max-w-[80%] ${isUser ? "items-end" : "items-start"} flex flex-col`}>
        {/* Imagem gerada */}
        {message.image && (
          <div className="mb-2 rounded-xl overflow-hidden border border-gray-700 relative">
            <img
              src={message.image.url}
              alt={message.image.prompt}
              className="max-w-sm w-full object-cover"
              loading="lazy"
            />
            <button
              onClick={handleDownloadImage}
              className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-lg transition-all"
              title="Baixar imagem"
            >
              <Download size={14} />
            </button>
          </div>
        )}

        {/* Bubble */}
        <div className={`relative rounded-2xl px-4 py-2.5 ${
          isUser
            ? "bg-indigo-600 text-white rounded-tr-sm"
            : "bg-gray-800 text-gray-100 rounded-tl-sm"
        }`}>
          {editing ? (
            <div className="flex flex-col gap-2 min-w-48">
              <textarea
                ref={textareaRef}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="bg-transparent resize-none outline-none text-sm w-full min-h-16"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) handleSaveEdit()
                  if (e.key === "Escape") setEditing(false)
                }}
              />
              <div className="flex gap-1 justify-end">
                <button onClick={handleSaveEdit} className="p-1 hover:bg-white/10 rounded text-green-400">
                  <Check size={14} />
                </button>
                <button onClick={() => setEditing(false)} className="p-1 hover:bg-white/10 rounded text-red-400">
                  <X size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-sm leading-relaxed">
              <ReactMarkdown
                components={{
                  code({ node, inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || "")
                    if (!inline && match) {
                      return (
                        <div className="relative mt-2 mb-1">
                          <div className="flex items-center justify-between bg-gray-900 px-3 py-1 rounded-t-lg">
                            <span className="text-xs text-gray-400">{match[1]}</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(String(children))
                                toast.success("Codigo copiado!")
                              }}
                              className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                            >
                              <Copy size={11} /> Copiar
                            </button>
                          </div>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ margin: 0, borderRadius: "0 0 8px 8px" }}
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        </div>
                      )
                    }
                    return <code className="bg-black/30 px-1 py-0.5 rounded text-xs" {...props}>{children}</code>
                  },
                  p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc list-inside mb-1 space-y-0.5">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal list-inside mb-1 space-y-0.5">{children}</ol>,
                  h1: ({ children }) => <h1 className="text-lg font-bold mb-1">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-semibold mb-1">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-semibold mb-1">{children}</h3>,
                  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Actions + timestamp */}
        <div className={`flex items-center gap-1 mt-0.5 px-1 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? "flex-row-reverse" : ""}`}>
          <span className="text-xs text-gray-500">{formatTime(message.timestamp)}</span>
          
          {isUser && !editing && (
            <button onClick={handleEdit} className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-all" title="Editar">
              <Edit2 size={12} />
            </button>
          )}
          
          <button onClick={handleCopy} className="p-1 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-all" title="Copiar">
            <Copy size={12} />
          </button>
          
          {!isUser && (
            <button
              onClick={() => onSpeak(message.id, message.content)}
              className={`p-1 rounded transition-all ${isSpeaking ? "text-indigo-400 hover:bg-gray-700" : "text-gray-400 hover:bg-gray-700 hover:text-white"}`}
              title={isSpeaking ? "Parar leitura" : "Ler em voz alta"}
            >
              {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
            </button>
          )}
        </div>
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-lg bg-gray-600 flex items-center justify-center ml-2 mt-1 flex-shrink-0">
          <User size={14} className="text-white" />
        </div>
      )}
    </div>
  )
}