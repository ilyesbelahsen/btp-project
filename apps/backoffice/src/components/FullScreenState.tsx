import { LoaderCircle } from 'lucide-react';

export function FullScreenState({ message }: { message: string }) {
  return (
    <main className="full-screen-state">
      <span className="loading-mark"><LoaderCircle size={21} className="spin" /></span>
      <p>{message}</p>
    </main>
  );
}
