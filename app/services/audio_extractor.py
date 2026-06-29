import ffmpeg
import os

def extract_audio(video_path: str, output_audio_path: str):

    try:
        # -vn ignora o vídeo, pcm_s16le e ar=16k deixam o áudio otimizado para o Whisper
        stream = ffmpeg.input(video_path)
        stream = ffmpeg.output(stream, output_audio_path, vn=None, acodec='pcm_s16le', ac=1, ar='16k')
        
        # quiet=True evita poluir o terminal, overwrite_output=True substitui se já existir
        ffmpeg.run(stream, overwrite_output=True, quiet=True)
        return output_audio_path
    
    except ffmpeg.Error as e:
        print(f"Erro no FFmpeg: {e.stderr.decode('utf8', errors='ignore') if e.stderr else 'Desconhecido'}")
        raise Exception("Falha catastrófica ao extrair o áudio do vídeo.")