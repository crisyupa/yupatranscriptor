import React, { useState } from 'react';
import { AppState, TranscriptionState, ToolMode } from './types';
import FileUploader from './components/FileUploader';
import TranscriptionResult from './components/TranscriptionResult';
import ImageTool from './components/ImageTool';
import TextUtilities from './components/TextUtilities';
import { transcribeMedia } from './services/geminiService';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolMode>('audio-video');
  
  // Transcription State
  const [transcriptionState, setTranscriptionState] = useState<TranscriptionState>({
    status: AppState.IDLE,
    text: '',
    progress: 0,
    fileName: ''
  });

  const handleTranscriptionFileSelect = async (file: File) => {
    // Increased limit to 500MB
    if (file.size > 500 * 1024 * 1024) {
      setTranscriptionState({
        status: AppState.ERROR,
        text: '',
        progress: 0,
        fileName: file.name,
        error: "El archivo es demasiado grande (>500MB). Por favor usa archivos más pequeños."
      });
      return;
    }

    setTranscriptionState({
      status: AppState.PROCESSING,
      text: '',
      progress: 0,
      fileName: file.name
    });

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64String = reader.result as string;
        if (!base64String) throw new Error("Failed to read file.");
        const base64Data = base64String.split(',')[1];
        
        await transcribeMedia(
          base64Data, 
          file.type, 
          (chunk) => {
            setTranscriptionState(prev => ({
              ...prev,
              text: prev.text + chunk
            }));
          }
        );

        setTranscriptionState(prev => ({ ...prev, status: AppState.COMPLETED }));
      } catch (error: any) {
        console.error("Processing failed", error);
        setTranscriptionState(prev => ({ 
          ...prev, 
          status: AppState.ERROR,
          error: error.message || "Error en la transcripción."
        }));
      }
    };
    
    reader.onerror = () => {
        setTranscriptionState(prev => ({ 
          ...prev, 
          status: AppState.ERROR,
          error: "Error leyendo el archivo local."
        }));
    };

    reader.readAsDataURL(file);
  };

  const handleUrlSelect = (url: string) => {
    setTranscriptionState({
        status: AppState.PROCESSING,
        text: '',
        progress: 0,
        fileName: url
    });

    setTimeout(() => {
        setTranscriptionState(prev => ({
            ...prev,
            status: AppState.ERROR,
            error: "Demo Limitada: La descarga directa de YouTube/TikTok requiere un servidor backend (por políticas de CORS y Google). Por favor descarga el video usando una herramienta externa y sube el archivo .MP4 aquí para transcribirlo con Gemini."
        }));
    }, 2000);
  };

  const handleTranscriptionReset = () => {
    setTranscriptionState({
      status: AppState.IDLE,
      text: '',
      progress: 0,
      fileName: ''
    });
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col font-sans selection:bg-fuchsia-500 selection:text-white">
      
      {/* Header Glassmorphic */}
      <header className="fixed top-0 w-full z-50 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl supports-[backdrop-filter]:bg-slate-950/40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => window.location.reload()}>
            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)] group-hover:shadow-[0_0_25px_rgba(168,85,247,0.8)] transition-all duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Yupa<span className="text-fuchsia-400 font-light">Suite</span>
            </span>
          </div>

          {/* Nav Pills */}
          <div className="hidden md:flex bg-white/5 p-1 rounded-xl border border-white/10 backdrop-blur-md">
             <button 
               onClick={() => setActiveTool('audio-video')}
               className={`px-5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 ${activeTool === 'audio-video' ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-purple-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
             >
               Audio/Video
             </button>
             <button 
               onClick={() => setActiveTool('image-ocr')}
               className={`px-5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 ${activeTool === 'image-ocr' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-teal-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
             >
               OCR Imágenes
             </button>
             <button 
               onClick={() => setActiveTool('text-utils')}
               className={`px-5 py-1.5 rounded-lg text-sm font-semibold transition-all duration-300 ${activeTool === 'text-utils' ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
             >
               Herramientas Texto
             </button>
          </div>

          <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-400">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="text-xs text-emerald-200">Gemini 2.5 Active</span>
            </div>
          </nav>
        </div>
        
        {/* Mobile Nav */}
        <div className="md:hidden flex border-t border-white/5 bg-slate-950/80 backdrop-blur-xl">
             <button 
               onClick={() => setActiveTool('audio-video')}
               className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTool === 'audio-video' ? 'text-fuchsia-400 border-b-2 border-fuchsia-400' : 'text-slate-400'}`}
             >
               A/V
             </button>
             <button 
               onClick={() => setActiveTool('image-ocr')}
               className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTool === 'image-ocr' ? 'text-teal-400 border-b-2 border-teal-400' : 'text-slate-400'}`}
             >
               OCR
             </button>
             <button 
               onClick={() => setActiveTool('text-utils')}
               className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTool === 'text-utils' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400'}`}
             >
               Texto
             </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-start pt-24 pb-20 px-4 w-full">
        
        {/* TRANSCRIPTION VIEW */}
        {activeTool === 'audio-video' && (
          <>
            {transcriptionState.status === AppState.IDLE && (
              <div className="w-full max-w-4xl text-center space-y-10 animate-fade-in-up mt-8">
                <div className="space-y-6">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-300 text-sm font-medium mb-4 backdrop-blur-sm shadow-[0_0_15px_rgba(219,39,119,0.2)]">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    Potenciado por Gemini 2.5 Flash
                  </div>
                  <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white leading-tight drop-shadow-2xl">
                    Transcribe <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400">
                      Cualquier Contenido
                    </span>
                  </h1>
                  <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                    Extrae texto de videos y audios al instante. Compatible con archivos locales y preparado para el futuro.
                  </p>
                </div>

                <FileUploader 
                    onFileSelect={handleTranscriptionFileSelect} 
                    onUrlSelect={handleUrlSelect}
                    accept="audio/*,video/*"
                    title="Sube Video o Audio"
                    subtitle="MP4, MP3, WAV, MOV (Max 500MB)"
                />
              </div>
            )}

            {(transcriptionState.status === AppState.PROCESSING || transcriptionState.status === AppState.COMPLETED) && (
              <TranscriptionResult 
                text={transcriptionState.text} 
                isProcessing={transcriptionState.status === AppState.PROCESSING} 
                onReset={handleTranscriptionReset}
              />
            )}

            {transcriptionState.status === AppState.ERROR && (
              <div className="text-center mt-12 max-w-2xl mx-auto animate-fade-in">
                <div className="p-8 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-200 mb-8 backdrop-blur-md shadow-[0_0_30px_rgba(239,68,68,0.1)]">
                  <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-red-400">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                     </svg>
                  </div>
                  <h3 className="font-bold text-xl mb-3 text-white">Oops, algo salió mal</h3>
                  <p className="leading-relaxed text-red-100/80">{transcriptionState.error}</p>
                </div>
                <button onClick={handleTranscriptionReset} className="px-8 py-3 bg-white text-slate-900 hover:bg-slate-200 rounded-xl font-bold transition-all shadow-lg hover:shadow-white/20">
                  Intentar de nuevo
                </button>
              </div>
            )}
          </>
        )}

        {/* IMAGE OCR VIEW */}
        {activeTool === 'image-ocr' && (
          <ImageTool />
        )}

        {/* TEXT UTILITIES VIEW */}
        {activeTool === 'text-utils' && (
          <TextUtilities />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950/40 backdrop-blur-md py-8 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} YupaSuite. Diseñado con pasión y Gemini API.</p>
      </footer>
    </div>
  );
};

export default App;