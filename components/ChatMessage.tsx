import React, { useState } from 'react';
import { Message } from '@/lib/types';
import { BarChart2, X } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { VisualizationRenderer } from './visualizations/VisualizationRenderer';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const [showViz, setShowViz] = useState(false);

  return (
    <div className={cn("flex w-full mb-4", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] px-4 py-3 shadow-sm",
          isUser
            ? "bg-[var(--pwc-red)] text-white rounded-t-2xl rounded-bl-2xl"
            : "bg-white text-[var(--pwc-gray-dark)] border border-[var(--pwc-gray-mid)] rounded-t-2xl rounded-br-2xl"
        )}
      >
        <div className="whitespace-pre-wrap text-sm leading-relaxed">
          {message.content}
          {message.isStreaming && !isUser && (
            <span className="inline-flex ml-1">
              <span className="animate-bounce mx-[1px]">.</span>
              <span className="animate-bounce mx-[1px]" style={{ animationDelay: '0.2s' }}>.</span>
              <span className="animate-bounce mx-[1px]" style={{ animationDelay: '0.4s' }}>.</span>
            </span>
          )}
        </div>
        
        {!isUser && message.visualization && !showViz && (
          <button 
            onClick={() => setShowViz(true)}
            className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--pwc-gray-light)] hover:bg-gray-200 cursor-pointer rounded-full border border-[var(--pwc-gray-mid)] text-xs font-medium text-[var(--pwc-black)] transition-colors"
          >
            <BarChart2 className="w-3.5 h-3.5 text-[var(--pwc-red)]" />
            <span>View Visualization</span>
          </button>
        )}

        {!isUser && message.visualization && showViz && (
          <div className="mt-4 pt-4 border-t border-[var(--pwc-gray-mid)] animate-in fade-in duration-300">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-[var(--pwc-gray-dark)] uppercase tracking-wider">
                Visualization
              </span>
              <button
                onClick={() => setShowViz(false)}
                className="p-1.5 hover:bg-[var(--pwc-gray-light)] rounded-full text-[var(--pwc-gray-dark)] transition-colors"
                title="Close Visualization"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-full overflow-x-auto bg-white rounded-lg">
              <VisualizationRenderer visualization={message.visualization} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
