import React, { useRef, useState } from 'react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  onUrlSelect?: (url: string) => void;
  accept: string;
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
}

const FileUploader: React.FC<FileUploaderProps> = ({ 
  onFileSelect, 
  onUrlSelect,
  accept, 
  title = "Sube tu Archivo", 
  subtitle = "Arrastra y suelta tu archivo aquí",
  icon
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<'upload' | 'link'>('upload');
  const [urlInput, setUrlInput] = useState('');

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (activeTab === 'upload') {
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        validateAndUpload(files[0]);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndUpload(e.target.files[0]);
    }
  };

  const handleUrlSubmit = () => {
    if (urlInput.trim() && onUrlSelect) {
      onUrlSelect(urlInput.trim());
    }
  };

  const validateAndUpload = (file: File) => {
    const acceptTypes = accept.split(',').map(t => t.trim());
    const fileType = file.type;
    
    const isValid = acceptTypes.some(type => {
      if (type.endsWith('/*')) {
        const category = type.split('/')[0];
        return fileType.startsWith(category + '/');
      }
      return fileType === type;
    });

    if (isValid || accept === "*") {
      onFileSelect(file);
    } else {
      alert(`Tipo de archivo no válido. Se espera: ${accept}`);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in-up">
      
      {/* Tabs Switcher - Only show if onUrlSelect is provided */}
      {onUrlSelect && (
        <div className="flex justify-center mb-6">
          <div className="bg-white/5 backdrop-blur-md p-1 rounded-xl inline-flex border border-white/10">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === 'upload' 
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-fuchsia-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Subir Archivo
            </button>
            <button
              onClick={() => setActiveTab('link')}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === 'link' 
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-fuchsia-500/20' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Enlace de Video
            </button>
          </div>
        </div>
      )}

      {activeTab === 'upload' ? (
        <div 
          className={`
            relative group cursor-pointer
            border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300
            backdrop-blur-sm
            ${isDragging 
              ? 'border-fuchsia-400 bg-fuchsia-500/10 scale-[1.02] shadow-[0_0_30px_rgba(192,38,211,0.3)]' 
              : 'border-white/10 hover:border-fuchsia-500/50 hover:bg-white/5 bg-slate-900/40'
            }
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleChange}
            accept={accept}
            className="hidden"
          />
          
          <div className="flex flex-col items-center justify-center gap-6">
            <div className={`
              w-24 h-24 rounded-3xl flex items-center justify-center shadow-2xl transition-all duration-500
              ${isDragging ? 'bg-fuchsia-500 text-white rotate-12' : 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white'}
            `}>
              {icon || (
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z" />
                </svg>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white tracking-tight">
                {title}
              </h3>
              <p className="text-slate-300 text-base max-w-md mx-auto">
                {subtitle}
              </p>
            </div>

            <button className="px-8 py-3 bg-white text-violet-900 hover:bg-slate-100 rounded-xl font-bold shadow-lg transition-all transform hover:-translate-y-1">
              Seleccionar del Dispositivo
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/40 backdrop-blur-sm border border-white/10 rounded-3xl p-10 flex flex-col items-center gap-6 shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white shadow-lg mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
            </svg>
          </div>
          
          <div className="text-center space-y-2">
             <h3 className="text-xl font-bold text-white">Pegar Enlace</h3>
             <p className="text-slate-400 text-sm">Soporta YouTube, Facebook, TikTok (Direct Links)</p>
          </div>

          <div className="w-full max-w-lg relative group">
            <input 
              type="text" 
              placeholder="https://www.youtube.com/watch?v=..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full bg-slate-950/50 border border-slate-700 text-white p-4 pl-12 rounded-xl focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent outline-none transition-all"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607z" />
              </svg>
            </div>
          </div>

          <button 
            onClick={handleUrlSubmit}
            disabled={!urlInput.trim()}
            className="w-full max-w-lg py-3.5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-500/25 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Procesar Enlace
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUploader;