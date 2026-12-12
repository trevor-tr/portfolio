import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Header } from '@/components/layout/Header';
import Home from '@/features/home/Home';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="mx-auto flex min-h-dvh w-full max-w-site flex-col">
      <Header />
      <main className="flex flex-1 flex-col">
        <Home />
      </main>
    </div>
  </StrictMode>,
);
