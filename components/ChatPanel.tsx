import React, { useState, useRef, useEffect } from 'react';
import { Message, VisualizationData } from '@/lib/types';
import { ChatMessage } from './ChatMessage';
import { Send } from 'lucide-react';
import { streamChat } from '@/lib/api';

export function ChatPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'agent',
      content: 'Hello! I am FinAgent, your financial research assistant. How can I help you today?',
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [sessionId] = useState(() => Math.random().toString(36).substring(7));

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    const agentMsgId = (Date.now() + 1).toString();
    setMessages(prev => [
      ...prev,
      { id: agentMsgId, role: 'agent', content: '', isStreaming: true }
    ]);

    await streamChat(
      userMsg.content,
      sessionId,
      newMessages,
      (text, visualization) => {
        setMessages(prev => prev.map(msg => 
          msg.id === agentMsgId 
            ? { ...msg, content: text, visualization } 
            : msg
        ));
      }
    );

    setMessages(prev => prev.map(msg => 
      msg.id === agentMsgId 
        ? { ...msg, isStreaming: false } 
        : msg
    ));
    setIsTyping(false);
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-[var(--pwc-gray-mid)]">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-[var(--pwc-gray-mid)] px-6 py-4 flex items-center">
        <div className="w-8 h-8 bg-[var(--pwc-red)] rounded flex items-center justify-center mr-3">
          <span className="text-white font-bold text-lg leading-none">F</span>
        </div>
        <h1 className="text-[var(--pwc-red)] font-bold text-xl tracking-tight">FinAgent</h1>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {messages.map(msg => (
          <ChatMessage 
            key={msg.id} 
            message={msg} 
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-[var(--pwc-gray-mid)]">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about a company, stock price, or financial metric..."
            className="w-full pl-4 pr-12 py-3 bg-[var(--pwc-gray-light)] border border-[var(--pwc-gray-mid)] rounded-full focus:outline-none focus:border-[var(--pwc-red)] focus:ring-1 focus:ring-[var(--pwc-red)] transition-colors text-sm text-[var(--pwc-black)]"
            disabled={isTyping}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="absolute right-2 p-2 bg-[var(--pwc-red)] text-white rounded-full hover:bg-[var(--pwc-red-dark)] disabled:opacity-50 disabled:hover:bg-[var(--pwc-red)] transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
