from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import routes
import os

# Cria as pastas necessárias caso não existam
os.makedirs("temp_uploads", exist_ok=True)
os.makedirs("outputs", exist_ok=True)

app = FastAPI(
    title="VoxAI Backend",
    description="API para processamento de vídeos e geração de legendas automáticas.",
    version="1.0.0"
)

# Configuração do CORS para permitir requisições do Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Em produção, substitua "*" pela URL do frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registra os endpoints definidos no arquivo routes.py
app.include_router(routes.router, prefix="/api")

@app.get("/")
def root():
    return {"message": "Bem-vindo à API do VoxAI. Sistema operante."}