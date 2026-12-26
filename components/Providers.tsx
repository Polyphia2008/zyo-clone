'use client';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Toaster } from 'sonner';
export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Tooltip.Provider delayDuration={200}>
      {children}
      <Toaster theme="dark" position="top-center" richColors closeButton toastOptions={{ className: 'zyo-toast' }} />
    </Tooltip.Provider>
  );
}
