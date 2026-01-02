import React, { useState, useRef } from 'react';
import { AppState, TextUtilsState } from '../types';
import { correctSpelling, formatToAPA } from '../services/geminiService';

const EMOJI_DB = [
  { char: '😀', keywords: 'smile happy cara feliz' },
  { char: '😃', keywords: 'smile happy cara feliz' },
  { char: '😄', keywords: 'smile happy cara feliz' },
  { char: '😁', keywords: 'grin happy cara feliz' },
  { char: '😆', keywords: 'laugh risa' },
  { char: '😅', keywords: 'sweat smile sudor' },
  { char: '😂', keywords: 'joy laugh risa llorar' },
  { char: '🤣', keywords: 'rofl laugh risa' },
  { char: '😊', keywords: 'blush smile sonrojo' },
  { char: '😇', keywords: 'angel innocent' },
  { char: '🙂', keywords: 'smile leve' },
  { char: '😉', keywords: 'wink guiño' },
  { char: '😍', keywords: 'love eyes amor ojos' },
  { char: '🥰', keywords: 'love hearts amor corazones' },
  { char: '😘', keywords: 'kiss beso' },
  { char: '😗', keywords: 'kiss beso' },
  { char: '😋', keywords: 'yum rico' },
  { char: '😛', keywords: 'tongue lengua' },
  { char: '😜', keywords: 'wink tongue lengua guiño' },
  { char: '🤪', keywords: 'zany loco' },
  { char: '🤨', keywords: 'raised eyebrow duda' },
  { char: '🧐', keywords: 'monocle observar' },
  { char: '🤓', keywords: 'nerd smart inteligente' },
  { char: '😎', keywords: 'cool sunglasses gafas' },
  { char: '🤩', keywords: 'star struck estrella' },
  { char: '🥳', keywords: 'party fiesta' },
  { char: '😏', keywords: 'smirk presumido' },
  { char: '😒', keywords: 'unamused aburrido' },
  { char: '😞', keywords: 'disappointed decepcionado' },
  { char: '😔', keywords: 'pensive pensativo' },
  { char: 'worried', keywords: 'worried preocupado' },
  { char: '😕', keywords: 'confused confundido' },
  { char: '🙁', keywords: 'slight frown triste' },
  { char: '😣', keywords: 'persevere sufrir' },
  { char: '😖', keywords: 'confounded confundido' },
  { char: '😫', keywords: 'tired cansado' },
  { char: '😩', keywords: 'weary agotado' },
  { char: '🥺', keywords: 'pleading porfavor' },
  { char: '😢', keywords: 'cry tear llorar lagrima' },
  { char: '😭', keywords: 'sob cry llorar' },
  { char: '😤', keywords: 'triumph enojado humo' },
  { char: '😠', keywords: 'angry enojado' },
  { char: '😡', keywords: 'rage furioso' },
  { char: '🤬', keywords: 'cursing groseria' },
  { char: '🤯', keywords: 'exploding head mente explota' },
  { char: '😳', keywords: 'flushed sonrojado' },
  { char: '🥵', keywords: 'hot face calor' },
  { char: '🥶', keywords: 'cold face frio' },
  { char: '😱', keywords: 'scream grito miedo' },
  { char: 'mwiedo', keywords: 'fear miedo' },
  { char: '😰', keywords: 'sweat sudor' },
  { char: '😥', keywords: 'relieved alivio' },
  { char: '🤔', keywords: 'thinking pensar' },
  { char: '🤗', keywords: 'hugging abrazo' },
  { char: '🤫', keywords: 'shushing silencio' },
  { char: '🤥', keywords: 'lying mentiroso' },
  { char: '😶', keywords: 'no mouth silencio' },
  { char: '😐', keywords: 'neutral normal' },
  { char: '😑', keywords: 'expressionless sin expresion' },
  { char: '😬', keywords: 'grimace mueca' },
  { char: '🙄', keywords: 'rolling eyes ojos arriba' },
  { char: '😯', keywords: 'hushed sorprendido' },
  { char: '😦', keywords: 'frowning boca abierta' },
  { char: '😧', keywords: 'anguished angustiado' },
  { char: '😮', keywords: 'open mouth boca abierta' },
  { char: '😲', keywords: 'astonished asombrado' },
  { char: '🥱', keywords: 'yawning bostezo' },
  { char: '😴', keywords: 'sleeping durmiendo' },
  { char: '🤤', keywords: 'drooling babeando' },
  { char: '😪', keywords: 'sleepy sueño' },
  { char: '😵', keywords: 'dizzy mareado' },
  { char: '🤐', keywords: 'zipper boca cerrada' },
  { char: '🥴', keywords: 'woozy mareado' },
  { char: '🤢', keywords: 'nauseated asco' },
  { char: '🤮', keywords: 'vomiting vomito' },
  { char: '🤧', keywords: 'sneezing estornudo' },
  { char: '😷', keywords: 'mask mascara enfermo' },
  { char: '🤒', keywords: 'thermometer fiebre' },
  { char: '🤕', keywords: 'bandage herido' },
  { char: '👋', keywords: 'wave hola mano' },
  { char: '🤚', keywords: 'back of hand mano' },
  { char: '🖐', keywords: 'fingers splayed mano' },
  { char: '✋', keywords: 'raised hand mano alto' },
  { char: '🖖', keywords: 'vulcan saludo' },
  { char: '👌', keywords: 'ok okay' },
  { char: '🤏', keywords: 'pinching hand poco' },
  { char: '✌️', keywords: 'peace victory paz' },
  { char: '🤞', keywords: 'fingers crossed suerte' },
  { char: '🤟', keywords: 'love you te quiero' },
  { char: '🤘', keywords: 'rock sign rock' },
  { char: '🤙', keywords: 'call me llamame' },
  { char: '👈', keywords: 'point left izquierda' },
  { char: '👉', keywords: 'point right derecha' },
  { char: '👆', keywords: 'point up arriba' },
  { char: '🖕', keywords: 'middle finger dedo' },
  { char: '👇', keywords: 'point down abajo' },
  { char: '👍', keywords: 'thumbs up like bien' },
  { char: '👎', keywords: 'thumbs down dislike mal' },
  { char: '✊', keywords: 'fist puño' },
  { char: '👊', keywords: 'punch puño' },
  { char: '🤛', keywords: 'left fist puño' },
  { char: '🤜', keywords: 'right fist puño' },
  { char: '👏', keywords: 'clap aplauso' },
  { char: '🙌', keywords: 'hands up manos arriba' },
  { char: '👐', keywords: 'open hands manos abiertas' },
  { char: '🤲', keywords: 'palms up together manos' },
  { char: '🤝', keywords: 'handshake apreton' },
  { char: '🙏', keywords: 'pray thanks rezar gracias' },
  { char: '✍️', keywords: 'writing escribir' },
  { char: '💅', keywords: 'nail polish uñas' },
  { char: '🤳', keywords: 'selfie foto' },
  { char: '💪', keywords: 'muscle fuerza' },
  { char: '🧠', keywords: 'brain cerebro' },
  { char: '👀', keywords: 'eyes ojos ver' },
  { char: '👁️', keywords: 'eye ojo' },
  { char: '💋', keywords: 'kiss mark beso' },
  { char: '❤️', keywords: 'heart love rojo' },
  { char: '🧡', keywords: 'orange heart naranja' },
  { char: '💛', keywords: 'yellow heart amarillo' },
  { char: '💚', keywords: 'green heart verde' },
  { char: '💙', keywords: 'blue heart azul' },
  { char: '💜', keywords: 'purple heart morado' },
  { char: '🖤', keywords: 'black heart negro' },
  { char: '🤍', keywords: 'white heart blanco' },
  { char: '🤎', keywords: 'brown heart cafe' },
  { char: '💔', keywords: 'broken heart roto' },
  { char: '❣️', keywords: 'heart exclamation corazon' },
  { char: '💕', keywords: 'two hearts corazones' },
  { char: '💞', keywords: 'revolving hearts corazones' },
  { char: '💓', keywords: 'beating heart latido' },
  { char: '💗', keywords: 'growing heart corazon' },
  { char: '💖', keywords: 'sparkling heart brillo' },
  { char: '💘', keywords: 'cupid heart flecha' },
  { char: '💝', keywords: 'gift heart regalo' },
  { char: '🔥', keywords: 'fire fuego hot' },
  { char: '✨', keywords: 'sparkles stars magia' },
  { char: '🌟', keywords: 'glowing star estrella' },
  { char: '⭐', keywords: 'star estrella' },
  { char: '🌈', keywords: 'rainbow arcoiris' },
  { char: '☀️', keywords: 'sun sol' },
  { char: '🌙', keywords: 'moon luna' },
  { char: '🌚', keywords: 'new moon face luna' },
  { char: '⚡', keywords: 'high voltage rayo' },
  { char: '❄️', keywords: 'snowflake nieve' },
  { char: '☂️', keywords: 'umbrella paraguas' },
  { char: '☔', keywords: 'umbrella with rain drops lluvia' },
  { char: '🎉', keywords: 'party popper fiesta' },
  { char: '🎊', keywords: 'confetti ball confeti' },
  { char: '🎈', keywords: 'balloon globo' },
  { char: '🎂', keywords: 'birthday cake pastel' },
  { char: '🎁', keywords: 'gift regalo' },
  { char: '🏆', keywords: 'trophy trofeo' },
  { char: '🏅', keywords: 'medal medalla' },
  { char: '🥇', keywords: '1st place medal primero' },
  { char: '⚽', keywords: 'soccer ball futbol' },
  { char: '🏀', keywords: 'basketball basquetbol' },
  { char: '🏈', keywords: 'football americano' },
  { char: '⚾', keywords: 'baseball beisbol' },
  { char: '🎾', keywords: 'tennis tenis' },
  { char: '🏐', keywords: 'volleyball voleibol' },
  { char: '🏉', keywords: 'rugby football rugby' },
  { char: '🎱', keywords: 'pool 8 ball billar' },
  { char: '🎮', keywords: 'video game control' },
  { char: '🚀', keywords: 'rocket cohete' },
  { char: '✈️', keywords: 'airplane avion' },
  { char: '🚗', keywords: 'car coche auto' },
  { char: '🚲', keywords: 'bicycle bicicleta' },
  { char: '🚨', keywords: 'police car light alerta' },
  { char: '💡', keywords: 'light bulb foco idea' },
  { char: '💵', keywords: 'dollar banknote dinero' },
  { char: '💰', keywords: 'money bag dinero bolsa' },
  { char: '💎', keywords: 'gem stone diamante' },
  { char: '🔪', keywords: 'kitchen knife cuchillo' },
  { char: '🔫', keywords: 'water pistol pistola' },
  { char: '💣', keywords: 'bomb bomba' },
  { char: '☠️', keywords: 'skull crossbones calavera' },
  { char: '⚰️', keywords: 'coffin ataud' },
  { char: '✅', keywords: 'check mark button listo' },
  { char: '❌', keywords: 'cross mark error' },
  { char: '💯', keywords: 'hundred points cien' },
  { char: '‼️', keywords: 'double exclamation mark exclamacion' },
  { char: '⁉️', keywords: 'exclamation question mark' },
  { char: '❓', keywords: 'question mark pregunta' },
  { char: '💤', keywords: 'zzz sleep sueño' },
  { char: '🎵', keywords: 'musical note nota' },
  { char: '🎶', keywords: 'musical notes notas' },
  { char: '📷', keywords: 'camera camara' },
  { char: '📹', keywords: 'video camera video' },
  { char: '📱', keywords: 'mobile phone celular' },
  { char: '💻', keywords: 'laptop computer computadora' },
  { char: '🖥️', keywords: 'desktop computer computadora' },
  { char: '🖨️', keywords: 'printer impresora' },
  { char: '⌨️', keywords: 'keyboard teclado' },
  { char: '🖱️', keywords: 'mouse raton' },
  { char: '📅', keywords: 'calendar calendario' },
  { char: '📍', keywords: 'round pushpin ubicacion' },
  { char: '📎', keywords: 'paperclip clip' },
  { char: '🔒', keywords: 'locked cerrado' },
  { char: '🔓', keywords: 'unlocked abierto' },
  { char: '🔎', keywords: 'magnifying glass search buscar' },
  { char: '🤖', keywords: 'robot face robot' },
];

const TextUtilities: React.FC = () => {
  const [state, setState] = useState<TextUtilsState>({
    status: AppState.IDLE,
    inputText: '',
    outputText: '',
    mode: 'idle'
  });
  
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiSearch, setEmojiSearch] = useState('');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const handleCaseConvert = (type: 'upper' | 'lower' | 'capitalize') => {
    let result = '';
    const text = state.inputText;
    
    switch (type) {
      case 'upper':
        result = text.toUpperCase();
        break;
      case 'lower':
        result = text.toLowerCase();
        break;
      case 'capitalize':
        result = text.replace(/\b\w/g, c => c.toUpperCase());
        break;
    }
    
    setState(prev => ({ ...prev, outputText: result, mode: 'case', status: AppState.COMPLETED }));
  };

  const handleSpellCheck = async () => {
    if (!state.inputText.trim()) return;

    setState(prev => ({ ...prev, status: AppState.PROCESSING, mode: 'spellcheck' }));
    
    try {
      const corrected = await correctSpelling(state.inputText);
      setState(prev => ({ ...prev, outputText: corrected, status: AppState.COMPLETED }));
    } catch (error) {
      console.error(error);
      setState(prev => ({ ...prev, status: AppState.ERROR, outputText: "Error al conectar con el servicio de IA." }));
    }
  };

  const handleAPA = async () => {
    if (!state.inputText.trim()) return;

    setState(prev => ({ ...prev, status: AppState.PROCESSING, mode: 'apa' }));
    
    try {
      const formatted = await formatToAPA(state.inputText);
      setState(prev => ({ ...prev, outputText: formatted, status: AppState.COMPLETED }));
    } catch (error) {
      console.error(error);
      setState(prev => ({ ...prev, status: AppState.ERROR, outputText: "Error al procesar formato APA." }));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(state.outputText);
  };

  const handleInsertEmoji = (emoji: string) => {
    const textarea = textAreaRef.current;
    if (!textarea) {
        // Fallback if ref is not available
        setState(prev => ({ ...prev, inputText: prev.inputText + emoji }));
        return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = state.inputText;
    const newText = text.substring(0, start) + emoji + text.substring(end);
    
    setState(prev => ({ ...prev, inputText: newText }));
    
    // Focus and move cursor after the emoji
    setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  };

  const filteredEmojis = EMOJI_DB.filter(e => 
    emojiSearch === '' || e.keywords.toLowerCase().includes(emojiSearch.toLowerCase()) || e.char.includes(emojiSearch)
  );

  return (
    <div className="w-full max-w-5xl mx-auto animate-fade-in px-4 mt-6">
      <div className="text-center space-y-4 mb-10">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
          Herramientas de <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Texto</span>
        </h1>
        <p className="text-slate-300">Corrección, formato académico APA 7 y utilidades.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Input Section */}
        <div className="flex flex-col gap-4 relative">
          <div className="flex justify-between items-center relative">
            <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">Texto Original</label>
            <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${showEmojiPicker ? 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/50' : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'}`}
                >
                  <span className="text-base">😀</span> {showEmojiPicker ? 'Cerrar' : 'Emojis'}
                </button>
                <button 
                  onClick={() => setState(prev => ({ ...prev, inputText: '', outputText: '', status: AppState.IDLE }))}
                  className="text-xs text-slate-500 hover:text-white transition-colors"
                >
                  Borrar todo
                </button>
            </div>

            {/* Emoji Picker Popover */}
            {showEmojiPicker && (
                <div className="absolute z-20 top-full right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-4 w-72 backdrop-blur-xl animate-fade-in">
                   <div className="mb-3 relative">
                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                         <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                       </svg>
                       <input 
                         type="text" 
                         autoFocus
                         placeholder="Buscar emoji..." 
                         className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-fuchsia-500 focus:ring-1 focus:ring-fuchsia-500 transition-all placeholder-slate-500"
                         value={emojiSearch}
                         onChange={e => setEmojiSearch(e.target.value)}
                       />
                   </div>
                   <div className="grid grid-cols-6 gap-1 h-48 overflow-y-auto pr-1">
                      {filteredEmojis.map((e, idx) => (
                        <button 
                            key={idx} 
                            onClick={() => handleInsertEmoji(e.char)} 
                            className="hover:bg-white/10 p-1 rounded text-xl flex items-center justify-center transition-colors"
                            title={e.keywords}
                        >
                          {e.char}
                        </button>
                      ))}
                      {filteredEmojis.length === 0 && (
                          <div className="col-span-6 text-center text-slate-500 text-xs py-4">No se encontraron emojis</div>
                      )}
                   </div>
                </div>
            )}
          </div>
          
          <textarea
            ref={textAreaRef}
            value={state.inputText}
            onChange={(e) => setState(prev => ({ ...prev, inputText: e.target.value }))}
            placeholder="Escribe o pega tu texto aquí..."
            className="w-full h-80 bg-slate-900/60 border border-white/10 rounded-2xl p-5 text-slate-200 focus:ring-2 focus:ring-cyan-500/50 outline-none resize-none backdrop-blur-md shadow-inner transition-all"
          />
        </div>

        {/* Controls & Output Section */}
        <div className="flex flex-col gap-4">
          
          {/* Action Bar */}
          <div className="bg-white/5 border border-white/10 p-4 rounded-2xl backdrop-blur-md flex flex-wrap gap-3 items-center justify-center lg:justify-start">
             <button
               onClick={handleSpellCheck}
               disabled={state.status === AppState.PROCESSING || !state.inputText}
               className={`px-5 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                 state.status === AppState.PROCESSING && state.mode === 'spellcheck'
                   ? 'bg-cyan-900/50 text-cyan-200 cursor-wait' 
                   : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/20'
               }`}
             >
               {state.status === AppState.PROCESSING && state.mode === 'spellcheck' ? (
                 <span className="animate-spin">Wait</span>
               ) : '✨'} 
               Corrector
             </button>

             <button
               onClick={handleAPA}
               disabled={state.status === AppState.PROCESSING || !state.inputText}
               className={`px-5 py-2 rounded-xl font-bold text-sm flex items-center gap-2 transition-all ${
                 state.status === AppState.PROCESSING && state.mode === 'apa'
                   ? 'bg-amber-900/50 text-amber-200 cursor-wait' 
                   : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-lg shadow-amber-500/20'
               }`}
             >
               {state.status === AppState.PROCESSING && state.mode === 'apa' ? (
                 <span className="animate-spin">Wait</span>
               ) : '🎓'} 
               Estilo APA 7
             </button>

             <div className="w-px h-8 bg-white/10 mx-2 hidden sm:block"></div>

             <button 
               onClick={() => handleCaseConvert('upper')}
               disabled={!state.inputText}
               className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-semibold border border-white/5 transition-colors"
             >
               ABC
             </button>
             <button 
               onClick={() => handleCaseConvert('lower')}
               disabled={!state.inputText}
               className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-semibold border border-white/5 transition-colors"
             >
               abc
             </button>
             <button 
               onClick={() => handleCaseConvert('capitalize')}
               disabled={!state.inputText}
               className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-sm font-semibold border border-white/5 transition-colors"
             >
               Abc
             </button>
          </div>

          {/* Output Area */}
          <div className="relative flex-1">
             <div className="absolute -top-7 left-0 text-sm font-bold text-slate-300 uppercase tracking-wider flex justify-between w-full">
               <span>Resultado</span>
               {state.status === AppState.COMPLETED && (
                  <span className="text-emerald-400 text-xs flex items-center gap-1 animate-fade-in">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    Listo
                  </span>
               )}
             </div>
             <textarea
                readOnly
                value={state.outputText}
                placeholder="El resultado procesado aparecerá aquí..."
                className={`w-full h-80 bg-slate-950/80 border rounded-2xl p-5 text-slate-100 outline-none resize-none backdrop-blur-xl shadow-2xl transition-all ${
                  state.status === AppState.COMPLETED ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'border-white/10'
                }`}
             />
             <button 
               onClick={handleCopy}
               disabled={!state.outputText}
               className="absolute bottom-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-lg backdrop-blur-md transition-all hover:scale-105"
               title="Copiar resultado"
             >
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5" />
               </svg>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TextUtilities;