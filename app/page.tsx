'use client';

import React from 'react';
import { ChatPanel } from '@/components/ChatPanel';

export default function Home() {
  return (
    <main className="flex flex-col h-screen w-full overflow-hidden bg-[var(--pwc-gray-light)]">
      <div className="w-full max-w-5xl mx-auto h-full bg-white shadow-xl border-x border-[var(--pwc-gray-mid)]">
        <ChatPanel />
      </div>
    </main>
  );
}
