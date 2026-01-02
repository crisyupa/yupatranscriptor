import React, { useState, useRef, useEffect } from 'react';
import { Message, Role, Attachment } from '../types';
import ChatMessage from './ChatMessage';
import InputArea from './InputArea';
import { sendChatMessage } from '../services/geminiService';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: Role.MODEL,
      text: "¡Hola! Soy Nebula. Puedo ayudarte a redactar, analizar imágenes o responder tus preguntas. ¿En qué trabajamos hoy?"
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string, attachments: Attachment[]) => {
    if (!text.trim() && attachments.length === 0) return;

    const newUserMessage: Message = {
      role: Role.USER,
      text: text,
      attachments: attachments
    };

    const newHistory = [...messages, newUserMessage];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      const responseText = await sendChatMessage(newHistory);
      
      const newModelMessage: Message = {
        role: Role.MODEL,
        text: responseText
      };

      setMessages(prev => [...prev, newModelMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        role: Role.MODEL,
        text: "Lo siento, tuve un problema al procesar eso. Por favor intenta de nuevo."
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] animate-fade-in">
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
        {messages.map((msg, idx) => (
          <ChatMessage key={idx} message={msg} />
        ))}
        {isLoading && (
          <div className="flex justify-start w-full mb-6 animate-fade-in">
             <div className="bg-slate-800/80 backdrop-blur-md p-4 rounded-2xl rounded-bl-none border border-white/10 flex items-center gap-2 shadow-lg">
                <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce delay-75"></span>
                <span className="w-2 h-2 bg-fuchsia-400 rounded-full animate-bounce delay-150"></span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-4 bg-slate-950/60 backdrop-blur-md border-t border-white/10 rounded-t-3xl mx-2">
        <InputArea onSend={handleSend} isLoading={isLoading} />
      </div>
    </div>
  );
};

export default ChatInterface;