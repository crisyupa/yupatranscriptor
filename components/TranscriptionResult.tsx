import React from 'react';

interface TranscriptionResultProps {
  text: string;
  isProcessing: boolean;
  onReset: () => void;
}

const TranscriptionResult: React.FC<TranscriptionResultProps> = ({ text, isProcessing, onReset }) => {
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in px-4">
      <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          {isProcessing ? (
            <>
              <div className="relative flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fuchsia-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-fuchsia-500"></span>
              </div>
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                Transcribiendo...
              </span>
            </>
          ) : (
            <>
              <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-emerald-400">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                </svg>
              </div>
              <span className="text-white">Transcripción Lista</span>
            </>
          )}
        </h2>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={onReset}
            className="flex-1 md:flex-none px-5 py-2.5 text-sm font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-white/10"
          >
            Nueva
          </button>
          <button 
            onClick={handleCopy}
            disabled={!text}
            className="flex-1 md:flex-none px-5 py-2.5 text-sm font-medium bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white rounded-xl transition-all shadow-lg shadow-fuchsia-500/20 flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5" />
            </svg>
            Copiar
          </button>
        </div>
      </div>

      <div className="w-full bg-slate-950/70 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden min-h-[500px] flex flex-col relative group">
        <div className="absolute inset-0 bg-gradient-to-b from-fuchsia-500/5 to-transparent pointer-events-none"></div>
        
        {/* Editor-like Toolbar */}
        <div className="bg-white/5 border-b border-white/10 p-3 flex gap-2 items-center">
            <div className="flex gap-2 mr-4">
                <div className="h-3 w-3 rounded-full bg-red-500/80"></div>
                <div className="h-3 w-3 rounded-full bg-yellow-500/80"></div>
                <div className="h-3 w-3 rounded-full bg-emerald-500/80"></div>
            </div>
            <div className="text-xs text-slate-500 font-mono">resultado.txt</div>
        </div>
        
        <div className="flex-1 p-8 font-mono text-sm md:text-base leading-loose text-slate-200 whitespace-pre-wrap overflow-y-auto max-h-[65vh] selection:bg-fuchsia-500/30">
          {text || (
            <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-4 mt-10 opacity-50">
              <span className="italic">Esperando datos del audio...</span>
            </div>
          )}
          {isProcessing && (
            <span className="inline-block w-2 h-5 ml-1 bg-fuchsia-500 animate-pulse align-middle"></span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TranscriptionResult;