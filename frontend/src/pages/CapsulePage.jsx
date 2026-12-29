import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import confetti from 'canvas-confetti';
import { Lock, Unlock, Send, Share2, Sparkles, PlusCircle, Gift, X, ArrowRight, CheckCircle2, Volume2, VolumeX, ImagePlus } from 'lucide-react';
import { playSparkleSound, toggleFestiveMusic } from '../utils/sound';

const API_URL = 'https://newyear-gift-shelf-api.onrender.com/api';

const GIFT_COLORS = {
  purple: { name: 'Violet', box: 'from-purple-600 via-violet-600 to-indigo-800 border-amber-300', lid: 'from-purple-500 to-indigo-700 border-amber-300', ribbon: 'bg-amber-400' },
  gold: { name: 'Gold', box: 'from-amber-400 via-orange-500 to-red-600 border-yellow-200', lid: 'from-amber-300 to-orange-500 border-yellow-100', ribbon: 'bg-rose-600' },
  pink: { name: 'Rose', box: 'from-pink-500 via-rose-500 to-fuchsia-700 border-pink-200', lid: 'from-pink-400 to-rose-600 border-pink-100', ribbon: 'bg-cyan-300' },
  mint: { name: 'Mint', box: 'from-emerald-400 via-teal-500 to-cyan-700 border-emerald-200', lid: 'from-emerald-300 to-teal-600 border-emerald-100', ribbon: 'bg-amber-300' },
  cyan: { name: 'Blue', box: 'from-cyan-400 via-blue-600 to-indigo-800 border-cyan-200', lid: 'from-cyan-300 to-blue-600 border-cyan-100', ribbon: 'bg-pink-400' },
};

const WRAP_PATTERNS = [
  { id: 'solid', label: '✨ Foil', css: '' },
  { id: 'stripes', label: '🍬 Stripes', css: 'wrap-stripes' },
  { id: 'dots', label: '🫧 Dots', css: 'wrap-dots' },
  { id: 'grid', label: '🕸️ Grid', css: 'wrap-grid' },
];

const BOX_SHAPES = [
  { id: 'square', label: '🎁 Cube Box', lidClass: 'w-32 sm:w-36 h-6 rounded-t-xl', bodyClass: 'w-28 h-24 sm:w-32 sm:h-28 rounded-b-2xl' },
  { id: 'round', label: '🎩 Hatbox', lidClass: 'w-32 sm:w-36 h-7 rounded-t-full', bodyClass: 'w-28 h-24 sm:w-32 sm:h-28 rounded-b-full' },
  { id: 'chest', label: '🧰 Chest', lidClass: 'w-32 sm:w-36 h-8 rounded-t-3xl', bodyClass: 'w-32 sm:w-36 h-22 sm:h-24 rounded-b-xl' },
  { id: 'tall', label: '🗼 Tower', lidClass: 'w-26 sm:w-28 h-5 rounded-t-lg', bodyClass: 'w-24 h-28 sm:w-26 sm:h-32 rounded-b-xl' },
];

const THEME_BACKGROUNDS = {
  neon_midnight: 'from-purple-950 via-indigo-950 to-slate-950',
  sunset_gold: 'from-rose-950 via-purple-950 to-amber-950',
  cyber_pink: 'from-fuchsia-950 via-indigo-950 to-cyan-950',
};
export default function CapsulePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const secretKey = searchParams.get('key');

  const [capsule, setCapsule] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [musicOn, setMusicOn] = useState(false);
  const [step, setStep] = useState(1);
  const [senderName, setSenderName] = useState('');
  const [friendPrompt, setFriendPrompt] = useState('Drop a 2026 memory or a secret wish for 2027!');
  const [message, setMessage] = useState('');
  const [photoData, setPhotoData] = useState('');
  const [boxColor, setBoxColor] = useState('purple');
  const [boxPattern, setBoxPattern] = useState('stripes');
  const [boxShape, setBoxShape] = useState('square');
  const [badge, setBadge] = useState('🎁');
  const [submitting, setSubmitting] = useState(false);
  const [openedWish, setOpenedWish] = useState(null);

  const fetchCapsule = async () => {
    try {
      const url = secretKey ? `${API_URL}/capsules/${slug}/?key=${secretKey}` : `${API_URL}/capsules/${slug}/`;
      const res = await axios.get(url);
      setCapsule(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCapsule();
    return () => toggleFestiveMusic(false);
  }, [slug, secretKey]);

  useEffect(() => {
    if (!capsule) return;
    const timer = setInterval(() => {
      const diff = new Date(capsule.unlock_at) - new Date();
      if (diff <= 0) {
        setTimeLeft('🎉 ALL GIFTS UNLOCKED!');
        clearInterval(timer);
      } else {
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);
        setTimeLeft(`${d}d : ${h}h : ${m}m : ${s}s`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [capsule]);

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    toggleFestiveMusic(next);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 480;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        setPhotoData(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddWish = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    try {
      const fullPayload = photoData
        ? `[${friendPrompt}]\n${message}\n[PHOTO]${photoData}`
        : `[${friendPrompt}]\n${message}`;
      await axios.post(`${API_URL}/capsules/${slug}/wishes/`, {
        sender_name: senderName.trim() || 'Anonymous',
        message: fullPayload,
        card_color: `${boxColor}_${boxPattern}_${boxShape}`,
        badge,
      });
      setMessage('');
      setPhotoData('');
      playSparkleSound();
      confetti({ particleCount: 150, spread: 95, origin: { y: 0.65 } });
      await fetchCapsule();
      setStep(3);
    } catch (err) {
      alert('Failed to pack gift on shelf.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenGift = (wish) => {
    if (!canReadMessages) {
      alert(`🔒 This gift from ${wish.sender_name} is sealed inside the box until New Year 2027!`);
      return;
    }
    playSparkleSound();
    setOpenedWish(wish);
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
  };

  const handleReact = async (wishId, type) => {
    await axios.post(`${API_URL}/wishes/${wishId}/react/`, { type });
    fetchCapsule();
    if (openedWish && openedWish.id === wishId) {
      setOpenedWish((prev) => ({ ...prev, [type]: prev[type] + 1 }));
    }
  };

  const shareWhatsApp = () => {
    const cleanUrl = `${window.location.origin}/c/${slug}`;
    const text = `🎁 Pack a secret 2027 New Year gift box on ${capsule.owner_name}'s Gift Shelf! 👉 ${cleanUrl}`;
    const waBase = 'https://wa.me' + '?text=';
    window.open(waBase + encodeURIComponent(text), '_blank');
  };

  if (!capsule) {
    return (
      <div className="min-h-screen flex items-center justify-center text-amber-300 font-bold text-xl">
        ✨ Loading Gift Shelf...
      </div>
    );
  }

  const bgGradient = THEME_BACKGROUNDS[capsule.theme] || THEME_BACKGROUNDS.neon_midnight;
  const canReadMessages = capsule.is_unlocked || capsule.is_owner;
  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} text-white pb-20`}>
      <div className="max-w-5xl mx-auto px-4 pt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 border border-pink-400/30 text-sm font-bold text-pink-200 hover:bg-white/20 backdrop-blur-md"
          >
            <PlusCircle className="w-4 h-4" /> Create Yours
          </Link>

          <button
            type="button"
            onClick={handleToggleMusic}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-sm font-bold cursor-pointer ${
              musicOn ? 'bg-pink-500 text-white border-amber-300' : 'bg-white/10 text-indigo-200 border-white/20'
            }`}
          >
            {musicOn ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            {musicOn ? 'Music On' : 'Play Music'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/c/${slug}`);
              alert('Friend share link copied!');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-cyan-400 hover:bg-cyan-300 text-indigo-950 font-black text-sm shadow-lg cursor-pointer"
          >
            🔗 Copy Friend Link
          </button>

          {capsule.is_owner && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert('Secret Owner Link copied!');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-indigo-950 font-black text-sm shadow-lg cursor-pointer"
            >
              🔑 Save Secret Link
            </button>
          )}

          <button
            type="button"
            onClick={shareWhatsApp}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300 text-indigo-950 font-black text-sm shadow-lg hover:scale-105 transition-transform cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share on WhatsApp
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 text-center mt-8">
        {capsule.is_owner && (
          <span className="inline-block px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-xs font-bold mb-3">
            🔑 Owner Mode Active — Tap any gift box on your shelf to unwrap it!
          </span>
        )}
        <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-amber-200 via-pink-300 to-cyan-200 bg-clip-text text-transparent">
          {capsule.owner_name}&apos;s 2027 Gift Shelf
        </h1>
        <p className="text-indigo-200 mt-2 text-base">
          Pick a custom box shape, attach a photo or note, and seal it until 2027!
        </p>

        <div className="mt-5 inline-flex items-center gap-3 px-6 py-2.5 rounded-2xl bg-black/30 border border-fuchsia-400/40 shadow-xl backdrop-blur-md">
          <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
          <span className="font-mono text-lg md:text-xl font-black text-amber-300">
            {timeLeft || 'Calculating...'}
          </span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-amber-200 flex items-center gap-2">
            <Gift className="w-6 h-6 text-pink-400" />
            Packed Gifts on Shelf ({capsule.wishes.length})
          </h2>
          <span className="text-xs font-bold text-indigo-300">
            {canReadMessages ? '✨ Tap any gift to unwrap!' : '🔒 Messages & photos stay sealed until 2027'}
          </span>
        </div>

        <div className="rounded-3xl p-6 md:p-8 bg-black/30 backdrop-blur-xl border border-white/15 shadow-2xl">
          {capsule.wishes.length === 0 ? (
            <div className="text-center py-10 text-indigo-200 font-semibold">
              No gifts on the shelf yet! Be the first friend to pack a gift below 🎁✨
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-7 pt-3 items-end">
              {capsule.wishes.map((wish) => {
                const [cKey, pKey, sKey] = (wish.card_color || 'purple_solid_square').split('_');
                const colorObj = GIFT_COLORS[cKey] || GIFT_COLORS.purple;
                const patternObj = WRAP_PATTERNS.find((p) => p.id === pKey) || WRAP_PATTERNS[0];
                const shapeObj = BOX_SHAPES.find((s) => s.id === sKey) || BOX_SHAPES[0];

                return (
                  <div key={wish.id} className="animate-pop-shelf flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => handleOpenGift(wish)}
                      className="gift-box relative flex flex-col items-center cursor-pointer"
                    >
                      <div
                        className={`relative z-20 ${shapeObj.lidClass} bg-gradient-to-r ${colorObj.lid} ${patternObj.css} border-2 shadow-md flex items-center justify-center`}
                      >
                        <div className={`w-4 h-full ${colorObj.ribbon}`} />
                      </div>

                      <div
                        className={`relative ${shapeObj.bodyClass} -mt-0.5 bg-gradient-to-br ${colorObj.box} ${patternObj.css} border-x-2 border-b-2 shadow-2xl flex flex-col items-center justify-center overflow-hidden`}
                      >
                        <div className={`absolute inset-y-0 w-4 ${colorObj.ribbon} opacity-95 shadow`} />
                        <div className={`absolute inset-x-0 h-3.5 ${colorObj.ribbon} opacity-95 shadow`} />

                        <div className="relative z-10 w-11 h-11 rounded-full bg-indigo-950/90 border-2 border-white/80 flex items-center justify-center text-2xl shadow-lg">
                          {wish.badge}
                        </div>

                        <span className="relative z-10 mt-1.5 px-2 py-0.5 rounded-full bg-black/65 text-[10px] font-extrabold text-amber-200 flex items-center gap-1">
                          {canReadMessages ? (
                            <>
                              <Unlock className="w-3 h-3 text-emerald-400" /> Unwrap
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3 text-pink-300" /> Sealed
                            </>
                          )}
                        </span>
                      </div>
                    </button>

                    <div className="w-full h-3 mt-1.5 rounded-full bg-gradient-to-r from-amber-800 via-amber-500 to-amber-800 shadow-[0_4px_15px_rgba(245,158,11,0.45)]" />
                    <span className="mt-1.5 px-3 py-0.5 rounded-full bg-white/10 border border-white/15 text-xs font-extrabold text-amber-100 truncate max-w-[135px]">
                      From: {wish.sender_name}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <div className="max-w-xl mx-auto px-4 mt-12">
        <div className="p-6 md:p-8 rounded-3xl bg-indigo-950/80 backdrop-blur-xl border border-pink-400/35 shadow-2xl">
          {step === 1 && (
            <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-5 text-center">
              <div className="text-4xl">🎁</div>
              <h2 className="text-2xl font-black text-amber-300">
                Leave a Secret Gift for {capsule.owner_name}
              </h2>
              <p className="text-sm text-indigo-200">
                Step 1 of 2: Enter your name or nickname for the gift tag
              </p>

              <input
                type="text"
                placeholder="Your Name / Nickname (or leave blank for Anonymous)"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl bg-black/35 border border-purple-400/50 text-white placeholder-indigo-300/60 focus:outline-none focus:ring-2 focus:ring-amber-400 text-center font-bold"
              />

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-black text-base bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-indigo-950 flex items-center justify-center gap-2 shadow-xl hover:brightness-110 cursor-pointer"
              >
                Next: Customize Box, Photo &amp; Message <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleAddWish} className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-amber-300">
                  Step 2 of 2: Pack Gift From {senderName.trim() || 'Anonymous'}
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-pink-300 underline cursor-pointer"
                >
                  Edit Name
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-2">
                  1. Pick Box Shape
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {BOX_SHAPES.map((shp) => (
                    <button
                      type="button"
                      key={shp.id}
                      onClick={() => setBoxShape(shp.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        boxShape === shp.id
                          ? 'bg-cyan-500/35 border-amber-300 text-white scale-105'
                          : 'bg-black/30 border-white/15 text-indigo-200'
                      }`}
                    >
                      {shp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-2">
                  2. Pick Box Color
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(GIFT_COLORS).map(([key, item]) => (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setBoxColor(key)}
                      className={`py-2 px-1 rounded-xl bg-gradient-to-br ${item.box} border-2 text-[11px] font-extrabold text-center cursor-pointer ${
                        boxColor === key ? 'border-white scale-105 shadow-lg' : 'border-transparent opacity-70'
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-2">
                  3. Pick Wrapping Paper
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {WRAP_PATTERNS.map((pat) => (
                    <button
                      type="button"
                      key={pat.id}
                      onClick={() => setBoxPattern(pat.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer ${
                        boxPattern === pat.id
                          ? 'bg-pink-500/40 border-amber-300 text-white scale-105'
                          : 'bg-black/30 border-white/15 text-indigo-200'
                      }`}
                    >
                      {pat.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-2">
                  4. Pick Ribbon Charm
                </label>
                <div className="flex flex-wrap gap-2">
                  {['🎁', '🥂', '🔥', '🚀', '❤️', '🧸', '💎', '🎉'].map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      onClick={() => setBadge(emoji)}
                      className={`text-xl px-3 py-1 rounded-xl border cursor-pointer ${
                        badge === emoji
                          ? 'bg-pink-500/40 border-amber-300 scale-110'
                          : 'bg-black/30 border-white/10 opacity-75'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-1.5">
                  5. Choose a Question / Prompt
                </label>
                <select
                  value={friendPrompt}
                  onChange={(e) => setFriendPrompt(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-indigo-950 border border-purple-400/50 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                >
                  <option value="Drop a 2026 memory or a secret wish for 2027!">
                    🎆 Drop a 2026 memory or a secret wish for 2027!
                  </option>
                  <option value="One honest thing I never told you in 2026 🤫">
                    🤫 One honest thing I never told you in 2026
                  </option>
                  <option value="Our best crazy moment together 😂">
                    😂 Our best crazy moment together
                  </option>
                  <option value="My blessing & wish for your 2027 🎁">
                    🎁 My blessing &amp; wish for your 2027
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-1.5">
                  6. Attach a Memory Photo (Optional)
                </label>
                <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-black/35 border border-dashed border-cyan-400/60 text-cyan-200 text-xs font-bold cursor-pointer hover:bg-white/10">
                  <ImagePlus className="w-4 h-4" />
                  {photoData ? '✅ Photo Attached! (Click to change)' : 'Upload Photo or Selfie Inside Gift'}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {photoData && (
                  <img src={photoData} alt="Preview" className="mt-2 h-24 rounded-xl mx-auto border border-white/20 object-cover" />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-pink-200 mb-1.5">
                  7. Secret Message Inside the Box
                </label>
                <textarea
                  rows="3"
                  required
                  placeholder="Write your secret 2027 New Year message here..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-black/35 border border-purple-400/50 text-white placeholder-indigo-300/60 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-black text-base bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-indigo-950 flex items-center justify-center gap-2 shadow-xl hover:brightness-110 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sealing Gift...' : 'Pack & Place Gift on Shelf 🎁'}
              </button>
            </form>
          )}

          {step === 3 && (
            <div className="text-center space-y-5 py-3">
              <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto animate-bounce" />
              <h2 className="text-2xl font-black text-amber-300">
                Your Gift is Sealed on {capsule.owner_name}&apos;s Shelf! 🎁
              </h2>
              <p className="text-sm text-indigo-200">
                Your message and photo are safely packed inside the gift box above until New Year 2027.
              </p>

              <Link
                to="/"
                className="w-full py-4 rounded-2xl font-black text-lg bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 text-indigo-950 flex items-center justify-center gap-2 shadow-2xl hover:scale-105 transition-transform"
              >
                ✨ Create Your Own 2027 Gift Shelf
              </Link>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-bold text-indigo-300 hover:text-white underline cursor-pointer"
              >
                + Pack Another Gift Box
              </button>
            </div>
          )}
        </div>
      </div>

      {openedWish && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-md rounded-3xl p-7 bg-gradient-to-br from-purple-900 via-indigo-900 to-pink-900 border-2 border-amber-300 shadow-2xl text-center max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setOpenedWish(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-5xl mb-2">{openedWish.badge}</div>
            <h3 className="text-xl font-black text-amber-300">
              Gift From {openedWish.sender_name}
            </h3>

            {(() => {
              const [textPart, imgPart] = (openedWish.message || '').split('\n[PHOTO]');
              return (
                <>
                  {imgPart && (
                    <img
                      src={imgPart}
                      alt="Gift memory"
                      className="mt-4 max-h-56 w-full object-cover rounded-2xl border-2 border-amber-300/60 shadow-lg"
                    />
                  )}
                  <p className="mt-4 p-4 rounded-2xl bg-black/30 border border-white/15 text-white text-base leading-relaxed whitespace-pre-wrap">
                    &ldquo;{textPart}&rdquo;
                  </p>
                </>
              );
            })()}

            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleReact(openedWish.id, 'likes')}
                className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold cursor-pointer"
              >
                ❤️ {openedWish.likes}
              </button>
              <button
                type="button"
                onClick={() => handleReact(openedWish.id, 'fires')}
                className="px-4 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-sm font-bold cursor-pointer"
              >
                🔥 {openedWish.fires}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
