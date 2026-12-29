import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Sparkles, Gift, Lock, PartyPopper } from 'lucide-react';

const API_URL = 'https://newyear-gift-shelf-api.onrender.com/api';

export default function Home() {
  const navigate = useNavigate();
  const [ownerName, setOwnerName] = useState('');
  const [theme, setTheme] = useState('neon_midnight');
  const [unlockAt, setUnlockAt] = useState('2027-01-01T00:00');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!ownerName.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/capsules/`, {
        owner_name: ownerName,
        theme,
        unlock_at: new Date(unlockAt).toISOString(),
      });
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
      navigate(`/c/${res.data.slug}?key=${res.data.secret_key}`);
    } catch (err) {
      alert('Error creating capsule. Make sure Django server is running!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center px-4 py-10">
      <div className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0">
        <span className="absolute top-12 left-[8%] text-4xl animate-float opacity-60">🎁</span>
        <span className="absolute top-28 right-[10%] text-5xl animate-bounce opacity-50">🎆</span>
        <span className="absolute bottom-20 left-[12%] text-4xl animate-pulse opacity-60">✨</span>
        <span className="absolute bottom-16 right-[14%] text-4xl animate-float opacity-60">🥂</span>
      </div>

      <div className="relative z-10 text-center max-w-2xl mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black tracking-wider bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 text-indigo-950 shadow-lg mb-4">
          <Sparkles className="w-4 h-4" /> INTERACTIVE 2027 GIFT &amp; MEMORY SHELF
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight bg-gradient-to-r from-amber-200 via-pink-300 to-cyan-200 bg-clip-text text-transparent drop-shadow">
          Collect Secret Gift Boxes From Friends
        </h1>
        <p className="text-indigo-100/90 mt-3 text-base md:text-lg">
          Create your personal shelf, share your link, and let friends choose a prompt &amp; wrap custom gift boxes sealed until 2027!
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 mt-5 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-amber-300" /> Custom Gift Wraps
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-pink-300" /> Countdown Time-Lock
          </span>
          <span className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center gap-1.5">
            <PartyPopper className="w-3.5 h-3.5 text-cyan-300" /> Confetti &amp; Reactions
          </span>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-xl rounded-3xl p-7 md:p-8 bg-indigo-950/60 backdrop-blur-2xl border border-pink-400/30 glow-card">
        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-amber-200 mb-1.5">1. Your Name or Nickname</label>
            <input
              type="text"
              required
              placeholder="e.g. Mounii"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-purple-400/40 text-white placeholder-indigo-300/60 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-amber-200 mb-1.5">2. Pick Your Shelf Theme</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'neon_midnight', label: '🌌 Cosmic Aurora', colors: 'from-purple-600 to-indigo-600' },
                { id: 'sunset_gold', label: '🌅 Royal Gold', colors: 'from-rose-600 to-amber-500' },
                { id: 'cyber_pink', label: '💖 Candy Neon', colors: 'from-fuchsia-600 to-cyan-500' },
              ].map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setTheme(item.id)}
                  className={`p-3 rounded-xl text-xs font-extrabold border-2 transition-all bg-gradient-to-r ${item.colors} cursor-pointer ${
                    theme === item.id ? 'border-amber-300 scale-105 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-amber-200 mb-1.5">3. When Should the Gifts Unlock?</label>
            <input
              type="datetime-local"
              required
              value={unlockAt}
              onChange={(e) => setUnlockAt(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-purple-400/40 text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

            <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-black text-lg bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 hover:brightness-110 text-indigo-950 shadow-2xl transition-transform active:scale-95 cursor-pointer"
          >
            {loading ? 'Building Your Shelf...' : '🎁 Create My 2027 Gift Shelf'}
          </button>
        </form>
      </div>
    </div>
  );
}

