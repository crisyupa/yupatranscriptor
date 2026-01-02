import React, { useState } from 'react';
import FileUploader from './FileUploader';
import { extractTextFromImage } from '../services/geminiService';
import { AppState, ImageToolState } from '../types';
import TranscriptionResult from './TranscriptionResult';

const ImageTool: React.FC = () => {
  const [state, setState] = useState<ImageToolState>({
    status: AppState.IDLE,
    originalFile: null,
    previewUrl: null,
    extractedText: '',
    error: undefined
  });

  const handleFileSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    setState(prev => ({
      ...prev,
      status: AppState.IDLE, 
      originalFile: file,
      previewUrl: url,
      extractedText: '',
      error: undefined
    }));
  };

  const handleProcessImage = async () => {
    if (!state.originalFile || !state.previewUrl) return;

    setState(prev => ({ ...prev, status: AppState.PROCESSING }));

    const reader = new FileReader();
    reader.onloadend = async () => {
        try {
            const base64String = reader.result as string;
            const base64Data = base64String.split(',')[1];
            
            const text = await extractTextFromImage(base64Data, state.originalFile!.type);
            
            setState(prev => ({
                ...prev,
                status: AppState.COMPLETED,
                extractedText: text
            }));
        } catch (error) {
            console.error(error);
            setState(prev => ({
                ...prev,
                status: AppState.ERROR,
                error: "No se pudo extraer texto de la imagen."
            }));
        }
    };
    reader.readAsDataURL(state.originalFile);
  };

  const handleReset = () => {
    if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
    setState({
      status: AppState.IDLE,
      originalFile: null,
      previewUrl: null,
      extractedText: '',
    });
  };

  if (!state.originalFile) {
    return (
      <div className="w-full max-w-4xl animate-fade-in-up mt-8">
        <div className="text-center space-y-6 mb-12">
           <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight">
            Transcriptor de <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Imágenes</span>
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Extrae texto de documentos, capturas de pantalla o fotos al instante usando Visión IA.
          </p>
        </div>
        <FileUploader 
          onFileSelect={handleFileSelect} 
          accept="image/*"
          title="Sube una Imagen para OCR"
          subtitle="JPG, PNG, WebP (Documentos o Fotos)"
          icon={(
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5h.75v.75h-.75v-.75ZM13.5 19.5h.75v.75h-.75v-.75ZM19.5 13.5h.75v.75h-.75v-.75ZM19.5 19.5h.75v.75h-.75v-.75ZM16.5 16.5h.75v.75h-.75v-.75Z" />
            </svg>
          )}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto p-4 animate-fade-in">
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-8 bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-white/10 shadow-2xl">
        <button onClick={handleReset} className="text-sm text-slate-300 hover:text-white flex items-center gap-2 font-medium">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Elegir otra imagen
        </button>
        
        {state.status === AppState.IDLE && (
            <button
                onClick={handleProcessImage}
                className="px-8 py-2.5 rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white transform hover:scale-105"
            >
                Extraer Texto
            </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Source Image */}
        <div className="space-y-4">
            <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500 shadow-[0_0_10px_gray]"></span> Imagen Original
            </h3>
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50 flex items-center justify-center backdrop-blur-sm p-4">
                 <img src={state.previewUrl!} alt="Original" className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-lg" />
            </div>
        </div>

        {/* Result Area */}
        <div className="space-y-4">
            <h3 className="font-bold text-slate-200 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_springgreen]"></span> Texto Extraído
            </h3>
            
            {state.status === AppState.IDLE ? (
                <div className="h-full min-h-[300px] bg-white/5 border border-white/10 border-dashed rounded-2xl flex flex-col items-center justify-center text-slate-500 backdrop-blur-sm">
                    <p className="font-medium">Presiona "Extraer Texto" para comenzar</p>
                </div>
            ) : (
                <TranscriptionResult 
                    text={state.extractedText} 
                    isProcessing={state.status === AppState.PROCESSING} 
                    onReset={() => {}} // No reset needed here, handled by upper control
                />
            )}
        </div>
      </div>
    </div>
  );
};

export default ImageTool;
