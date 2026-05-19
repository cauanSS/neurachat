# Arquitetura NeuraChat

```
neurachat/
├── frontend/          # React + Vite + Tailwind
│   └── src/
│       ├── pages/     # Telas principais
│       ├── components/# UI reutilizável
│       ├── store/     # Estado global (Zustand)
│       ├── hooks/     # useSpeech, useChat
│       └── services/  # Chamadas API
└── backend/           # FastAPI (Python)
    ├── routers/       # Endpoints REST
    └── services/      # IA, Imagem, Firebase, Web Search
```

## Fluxo de Mensagem
1. Usuário digita ou fala → ChatInput
2. useSpeech transcreve áudio → texto
3. useChat envia para /api/chat
4. ai_service chama Claude + web_search
5. Resposta volta → MessageBubble renderiza markdown/código
6. speakText lê a resposta em voz alta
