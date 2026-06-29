from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse # Adicione esta importação
from app.services.audio_extractor import extract_audio
from app.services.transcriber import transcribe_audio
from app.utils.subtitle_generator import generate_srt # Importe o utilitário
import shutil
import os
import uuid

router = APIRouter()

@router.post("/upload/")
async def upload_video(file: UploadFile = File(...)):
    if not file.content_type.startswith("video/"):
        raise HTTPException(status_code=400, detail="Formato inválido. Envie um vídeo.")

    file_id = str(uuid.uuid4())
    video_extension = file.filename.split(".")[-1]
    video_path = os.path.join("temp_uploads", f"{file_id}.{video_extension}")
    audio_path = os.path.join("temp_uploads", f"{file_id}.wav")
    srt_path = os.path.join("outputs", f"{file_id}.srt") # Caminho da legenda

    try:
        with open(video_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        print(f"Extraindo áudio do vídeo {file_id}...")
        extract_audio(video_path, audio_path)
        
        print(f"Transcrevendo o áudio {file_id}...")
        segments = transcribe_audio(audio_path)
        
        print("Gerando arquivo .srt...")
        generate_srt(segments, srt_path)
        
        # Agora retornamos o arquivo físico para o usuário fazer download
        return FileResponse(
            path=srt_path, 
            filename=f"{file.filename.split('.')[0]}.srt",
            media_type="application/x-subrip"
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")