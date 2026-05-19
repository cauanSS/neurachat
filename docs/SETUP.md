# Setup do NeuraChat

## 1. Firebase (gratuito)
1. Crie projeto em https://console.firebase.google.com
2. Ative Authentication > Google e GitHub
3. Copie as credenciais para `frontend/src/firebase/config.js`
4. Baixe o Service Account JSON e salve em `backend/firebase_service_account.json`

## 2. Anthropic (Claude)
1. Crie conta em https://console.anthropic.com
2. Gere uma API Key e coloque em `backend/.env`

## 3. Replicate (imagens)
1. Crie conta em https://replicate.com (gratuito para começar)
2. Copie o token para `backend/.env`

## 4. Rodando
```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env  # preencha as chaves
uvicorn main:app --reload

# Frontend (outro terminal)
cd frontend
npm install
cp .env.example .env.local  # preencha as variáveis
npm run dev
```

Acesse: http://localhost:5173
