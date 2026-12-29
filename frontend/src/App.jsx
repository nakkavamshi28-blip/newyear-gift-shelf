import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CapsulePage from './pages/CapsulePage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col justify-between">
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/c/:slug" element={<CapsulePage />} />
          </Routes>
        </main>

        <footer className="py-5 text-center border-t border-white/10 bg-black/30 backdrop-blur-md">
          <p className="text-xs sm:text-sm font-bold tracking-wide text-indigo-200">
            ✨ Created with ❤️ by{' '}
            <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent font-black">
              Nakka Vamshi
            </span>{' '}
            · 2027 Time Capsule
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
