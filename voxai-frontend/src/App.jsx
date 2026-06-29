import { useState, useRef } from 'react';

function App() {
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState(null); // Para mostrar o vídeo na tela
  const [subtitleUrl, setSubtitleUrl] = useState(null); // Para injetar a legenda no player
  const [status, setStatus] = useState('idle'); // idle, uploading, success, error
  const [errorMessage, setErrorMessage] = useState('');
  
  const videoRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type.startsWith('video/')) {
      setFile(selectedFile);
      
      // Cria uma URL local para podermos dar "play" no vídeo imediatamente
      setVideoUrl(URL.createObjectURL(selectedFile));
      setSubtitleUrl(null); // Limpa legendas antigas se escolher outro vídeo
      setErrorMessage('');
      setStatus('idle');
    } else {
      setFile(null);
      setVideoUrl(null);
      setErrorMessage('Por favor, selecione um arquivo de vídeo válido.');
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setStatus('uploading');
    setErrorMessage('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/upload/', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Falha ao processar o vídeo no servidor.');
      }

      // 1. Recebe o texto puro do arquivo .srt gerado pelo backend
      const srtText = await response.text();

      // 2. Converte magicamente de SRT para VTT (Navegadores exigem VTT)
      // O VTT troca a vírgula dos milissegundos por ponto e exige um cabeçalho.
      const vttText = "WEBVTT\n\n" + srtText.replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
      
      // 3. Transforma o texto em um arquivo de legenda legível pelo navegador
      const vttBlob = new Blob([vttText], { type: 'text/vtt' });
      const vttUrl = window.URL.createObjectURL(vttBlob);

      setSubtitleUrl(vttUrl);
      setStatus('success');
      
      // Força o player de vídeo a recarregar para ler a legenda nova
      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current.play(); // Já dá o play automático com legenda!
      }

    } catch (error) {
      console.error(error);
      setStatus('error');
      setErrorMessage('Ocorreu um erro na comunicação com a IA. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-100">
      <div className="max-w-4xl w-full bg-white rounded-3xl shadow-2xl p-8 space-y-8 flex flex-col md:flex-row gap-8 items-start">
        
        {/* Lado Esquerdo: Controles */}
        <div className="w-full md:w-1/2 space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">VoxAI</h1>
            <p className="text-gray-500 font-medium">Acessibilidade digital através de legendas automáticas.</p>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-blue-500 transition-colors bg-gray-50">
            <input 
              type="file" 
              accept="video/*" 
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200 cursor-pointer transition-colors"
            />
          </div>

          {errorMessage && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl text-sm font-semibold">
              {errorMessage}
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || status === 'uploading'}
            className={`w-full py-4 px-4 rounded-xl text-white font-bold text-lg transition-all transform active:scale-[0.98] ${
              !file || status === 'uploading' 
                ? 'bg-gray-300 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700 shadow-xl hover:shadow-blue-500/30'
            }`}
          >
            {status === 'uploading' ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Transcrevendo...
              </span>
            ) : (
              'Gerar Legendas com IA'
            )}
          </button>
        </div>

        {/* Lado Direito: Player de Vídeo */}
        <div className="w-full md:w-1/2 bg-black rounded-2xl overflow-hidden shadow-inner aspect-video flex items-center justify-center relative">
          {videoUrl ? (
            <video 
              ref={videoRef}
              controls 
              className="w-full h-full object-contain"
              // O atributo crossOrigin é necessário para as legendas locais funcionarem
              crossOrigin="anonymous" 
            >
              <source src={videoUrl} type={file?.type} />
              
              {/* Onde a mágica acontece: A trilha de legendas */}
              {subtitleUrl && (
                <track 
                  label="Português" 
                  kind="subtitles" 
                  srcLang="pt-br" 
                  src={subtitleUrl} 
                  default 
                />
              )}
            </video>
          ) : (
            <div className="text-gray-500 flex flex-col items-center gap-3">
              <svg className="w-12 h-12 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
              </svg>
              <span className="font-medium text-sm">O vídeo aparecerá aqui</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default App;