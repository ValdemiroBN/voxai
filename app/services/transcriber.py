import whisper

# 1. Carregamos o modelo medium. Ele fará um download na primeira execução (cerca de 1.5GB).
print("Carregando modelo de IA (Medium)...")
model = whisper.load_model("medium")

def transcribe_audio(audio_path: str):
    try:

        result = model.transcribe(
            audio_path, 
            fp16=True 
        )
        
        # Opcional: Você pode até imprimir no terminal qual idioma a IA detectou!
        detected_language = result.get("language", "desconhecido")
        print(f"Idioma detectado pela IA: {detected_language.upper()}")
        
        return result["segments"]
        
    except Exception as e:
        raise Exception(f"Erro na engine de transcrição: {str(e)}")