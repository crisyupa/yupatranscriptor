import React from 'react';
import { Message, Role } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex flex-col max-w-[85%] md:max-w-[70%] ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Author Label */}
        <span className="text-xs text-slate-400 mb-1 px-1">
          {isUser ? 'Tú' : 'Nebula AI'}
        </span>

        {/* Bubble */}
        <div 
          className={`
            relative p-5 rounded-3xl shadow-lg backdrop-blur-sm overflow-hidden
            ${isUser 
              ? 'bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white rounded-br-none border border-white/10' 
              : 'bg-slate-800/80 text-slate-100 rounded-bl-none border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2)]'
            }
          `}
        >
          {/* Attachments */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {message.attachments.map((att, idx) => (
                <img 
                  key={idx}
                  src={att.previewUrl} 
                  alt="uploaded content" 
                  className="rounded-xl max-h-60 max-w-full object-cover border border-white/20 shadow-md"
                />
              ))}
            </div>
          )}

          {/* Text Content */}
          <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base">
            {message.text}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;