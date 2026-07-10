import React, { useState, useEffect, useRef, useCallback, useMemo, createContext, useContext } from 'react';
import {
  Home, Search, Compass, Film, Heart, MessageCircle, Send, Bookmark,
  PlusSquare, MoreHorizontal, Settings, LogOut, Moon, Sun, ChevronLeft, ChevronRight,
  X, BadgeCheck, UserPlus, UserMinus, Grid3x3, Camera, Image as ImageIcon, Smile,
  MapPin, Link2, Lock, Bell, Play, Volume2, VolumeX, Share2, ArrowLeft, Check,
  Edit3, Phone, Video, Info, Sparkles, Eye, EyeOff, Mail, User, AtSign, Loader2,
  Plus, ThumbsUp, HelpCircle, ShieldCheck, Palette, ChevronDown, Trash2
} from 'lucide-react';

/* ============================================================================
   SNAPGRAM — a single-file, production-quality Instagram-inspired demo app
   Architecture (virtual modules, all co-located in this file for the artifact):
     - theme tokens & fonts
     - mock data layer (users, posts, stories, notifications, conversations, reels)
     - AppContext (global state: auth, theme, data, toasts, navigation)
     - primitives (Logo, Avatar, Toast, Skeletons, GradientRing, Button)
     - feature components (StoriesBar, PostCard, CommentsSheet, StoryViewer, ...)
     - pages (Login, Signup, Home, Explore, Reels, Search, Notifications,
              Messages, Profile, EditProfile, Settings, Saved)
     - shell (TopNav, BottomNav, Sidebar) + root App
============================================================================ */

/* ---------------------------------- THEME --------------------------------- */
const GRADIENT = 'linear-gradient(135deg, #7C3AED 0%, #EC4899 55%, #F97316 100%)';
const GRADIENT_TEXT_CLASS = 'bg-clip-text text-transparent';

function useTheme(dark) {
  return useMemo(() => (dark ? {
    bg: 'bg-[#0B0B0F]', bg2: 'bg-[#131318]', card: 'bg-[#16161D]', cardAlt: 'bg-[#1C1C24]',
    border: 'border-[#26262F]', text: 'text-[#F2F2F5]', sub: 'text-[#8B8B95]', subtle: 'text-[#6C6C77]',
    hover: 'hover:bg-[#1F1F28]', input: 'bg-[#1C1C24] border-[#2C2C36] text-[#F2F2F5] placeholder-[#6C6C77]',
    divider: 'divide-[#26262F]', shadow: 'shadow-[0_8px_30px_rgba(0,0,0,0.45)]', skeleton: 'bg-[#1E1E27]',
  } : {
    bg: 'bg-[#FAFAFB]', bg2: 'bg-white', card: 'bg-white', cardAlt: 'bg-[#F5F5F7]',
    border: 'border-[#EDEDF0]', text: 'text-[#15151A]', sub: 'text-[#6B6B75]', subtle: 'text-[#9B9BA3]',
    hover: 'hover:bg-[#F5F5F7]', input: 'bg-[#F5F5F7] border-[#EDEDF0] text-[#15151A] placeholder-[#9B9BA3]',
    divider: 'divide-[#EDEDF0]', shadow: 'shadow-[0_8px_30px_rgba(20,20,30,0.08)]', skeleton: 'bg-[#EEEEF1]',
  }), [dark]);
}

/* -------------------------------- MOCK DATA -------------------------------- */
const pv = (n) => `https://i.pravatar.cc/300?img=${n}`;
const pic = (seed, w = 600, h = 750) => `https://picsum.photos/seed/${seed}/${w}/${h}`;

const SELF = {
  id: 'u0', username: 'you.codes', name: 'Alex Rivera', avatar: pv(12),
  bio: 'Building things that feel alive ✨ | Coffee-powered developer\nSan Francisco, CA', website: 'alexrivera.dev',
  followers: 1284, following: 312, posts: 6, verified: false, private: false,
};

const USERS = [
  SELF,
  { id: 'u1', username: 'maya.wanders', name: 'Maya Chen', avatar: pv(5), bio: 'Chasing sunsets across 30 countries 🌍', website: 'mayawanders.com', followers: 48200, following: 210, posts: 8, verified: true },
  { id: 'u2', username: 'jordan.frames', name: 'Jordan Blake', avatar: pv(8), bio: 'Street photographer | Film & digital', website: '', followers: 15300, following: 540, posts: 7, verified: true },
  { id: 'u3', username: 'nina.cooks', name: 'Nina Patel', avatar: pv(9), bio: 'Recipes for busy humans 🍜 New cookbook out now', website: 'ninacooks.kitchen', followers: 92100, following: 128, posts: 8, verified: true },
  { id: 'u4', username: 'leo.builds', name: 'Leo Martins', avatar: pv(15), bio: 'Furniture maker & woodworker', website: '', followers: 6400, following: 302, posts: 6, verified: false },
  { id: 'u5', username: 'sofia.travels', name: 'Sofia Rossi', avatar: pv(20), bio: 'Currently: Lisbon 🇵🇹 | Travel tips & guides', website: 'sofiarossi.travel', followers: 33800, following: 890, posts: 7, verified: false },
  { id: 'u6', username: 'kai.surfs', name: 'Kai Anderson', avatar: pv(22), bio: 'Ocean first, everything else second 🌊', website: '', followers: 21100, following: 405, posts: 6, verified: false },
  { id: 'u7', username: 'zara.art', name: 'Zara Ahmed', avatar: pv(24), bio: 'Digital illustrator | commissions open', website: 'zaraahmed.art', followers: 58900, following: 176, posts: 8, verified: true },
  { id: 'u8', username: 'theo.music', name: 'Theo Novak', avatar: pv(33), bio: 'Producer 🎧 new EP linked below', website: 'theonovak.fm', followers: 12700, following: 233, posts: 6, verified: false },
  { id: 'u9', username: 'amara.fit', name: 'Amara Johnson', avatar: pv(44), bio: 'Strength coach | 1:1 coaching link below', website: 'amarafit.co', followers: 40200, following: 189, posts: 7, verified: true },
];

const byId = (id) => USERS.find(u => u.id === id);

const COMMENT_BANK = [
  'This is absolutely stunning 😍', 'Okay but the composition here 🔥', 'Need this energy today',
  'How did you even find this spot?!', 'Saving this for later 📌', 'The colors!! 🧡',
  'This made my whole week', 'Ok I need to book a flight now', 'Underrated post fr',
  'The lighting is unreal', 'Not me screenshotting this', 'Living for this'
];

function makeComments(n, seed) {
  const out = [];
  const pool = USERS.filter(u => u.id !== SELF.id);
  for (let i = 0; i < n; i++) {
    const u = pool[(seed + i * 3) % pool.length];
    out.push({ id: `c-${seed}-${i}`, userId: u.id, text: COMMENT_BANK[(seed + i) % COMMENT_BANK.length], time: `${i + 1}h` });
  }
  return out;
}

const POSTS_SEED = [
  { userId: 'u1', img: pic('kyoto-lane', 1000, 1250), caption: 'Lost in the back alleys of Kyoto. Every corner is a postcard 🍁', location: 'Kyoto, Japan', likes: 4821, time: '2h', comments: 3 },
  { userId: 'u3', img: pic('ramen-bowl', 1000, 1000), caption: 'Sunday broth, 14 hours in the making. Recipe on my page 🍜', location: 'Home Kitchen', likes: 8210, time: '4h', comments: 5 },
  { userId: 'u2', img: pic('street-rain', 1000, 1250), caption: 'Shot on film, developed in my bathroom sink. Rain always finds the light.', location: 'New York City', likes: 3190, time: '6h', comments: 2 },
  { userId: 'u6', img: pic('big-wave', 1000, 1250), caption: 'Woke up at 5am for this one. Worth every minute 🌊', location: 'Pipeline, Oahu', likes: 12400, time: '8h', comments: 4 },
  { userId: 'u7', img: pic('digital-art', 1000, 1000), caption: 'New piece — 40 hours, way too much coffee. Prints available soon.', location: '', likes: 6720, time: '10h', comments: 3 },
  { userId: 'u5', img: pic('lisbon-tram', 1000, 1250), caption: 'Yellow tram, cobblestone streets, best pastel de nata of my life 🇵🇹', location: 'Lisbon, Portugal', likes: 5540, time: '12h', comments: 2 },
  { userId: 'u4', img: pic('walnut-table', 1000, 1000), caption: 'Walnut coffee table, six weeks start to finish. Grain matched by hand.', location: 'Workshop', likes: 2890, time: '1d', comments: 3 },
  { userId: 'u9', img: pic('gym-session', 1000, 1250), caption: 'Deload week is still a work week. Show up anyway 💪', location: 'Iron & Oak Gym', likes: 7310, time: '1d', comments: 4 },
  { userId: SELF.id, img: pic('code-desk', 1000, 1000), caption: 'Three days, one bug. Finally shipped it 🚀', location: '', likes: 940, time: '1d', comments: 2 },
  { userId: 'u8', img: pic('studio-console', 1000, 1250), caption: 'New EP mixed all week. Link in bio, headphones recommended 🎧', location: 'Home Studio', likes: 4110, time: '2d', comments: 3 },
  { userId: 'u1', img: pic('desert-dune', 1000, 1250), caption: 'The Sahara at golden hour looks unreal and unedited.', location: 'Merzouga, Morocco', likes: 9820, time: '2d', comments: 2 },
  { userId: 'u3', img: pic('pasta-plate', 1000, 1000), caption: 'Brown butter sage pasta. Fifteen minutes, zero regrets.', location: '', likes: 6030, time: '3d', comments: 3 },
  { userId: SELF.id, img: pic('mountain-hike', 1000, 1250), caption: 'Took the long way up. Glad I did.', location: 'Tahoe, CA', likes: 1220, time: '3d', comments: 1 },
  { userId: 'u7', img: pic('color-study', 1000, 1000), caption: 'Color study #12. Trying to unlearn my own habits.', location: '', likes: 3980, time: '4d', comments: 2 },
];

let POSTS = POSTS_SEED.map((p, i) => ({
  id: `p${i + 1}`,
  ...p,
  liked: false,
  saved: false,
  commentsList: makeComments(p.comments, i),
}));

const STORY_USERS = ['u1', 'u2', 'u3', 'u5', 'u6', 'u7', 'u8', 'u9'].map(id => byId(id));

const REELS = [
  { id: 'r1', userId: 'u6', img: pic('reel-surf', 720, 1280), caption: 'Last set of the day 🌊', likes: 22100, comments: 340, shares: 890 },
  { id: 'r2', userId: 'u9', img: pic('reel-gym', 720, 1280), caption: '30-day challenge, day 19 💪', likes: 15400, comments: 210, shares: 420 },
  { id: 'r3', userId: 'u3', img: pic('reel-cook', 720, 1280), caption: '60 second garlic noodles 🍜', likes: 41200, comments: 980, shares: 2200 },
  { id: 'r4', userId: 'u7', img: pic('reel-art', 720, 1280), caption: 'Speedpaint from sketch to final', likes: 18700, comments: 430, shares: 610 },
  { id: 'r5', userId: 'u1', img: pic('reel-travel', 720, 1280), caption: '48 hours in Kyoto ✨', likes: 33200, comments: 720, shares: 1500 },
  { id: 'r6', userId: 'u8', img: pic('reel-music', 720, 1280), caption: 'New drop teaser 🎧', likes: 9800, comments: 190, shares: 330 },
];

const NOTIFS = [
  { id: 'n1', userId: 'u1', type: 'like', text: 'liked your photo.', time: '2m', group: 'New', postImg: POSTS[8].img },
  { id: 'n2', userId: 'u3', type: 'follow', text: 'started following you.', time: '18m', group: 'New' },
  { id: 'n3', userId: 'u7', type: 'comment', text: 'commented: "This made my whole week"', time: '1h', group: 'Today' },
  { id: 'n4', userId: 'u9', type: 'mention', text: 'mentioned you in a comment.', time: '3h', group: 'Today' },
  { id: 'n5', userId: 'u2', type: 'like', text: 'liked your photo.', time: '5h', group: 'Today', postImg: POSTS[12].img },
  { id: 'n6', userId: 'u5', type: 'follow', text: 'started following you.', time: '1d', group: 'This Week' },
  { id: 'n7', userId: 'u6', type: 'like', text: 'liked your photo.', time: '2d', group: 'This Week', postImg: POSTS[8].img },
  { id: 'n8', userId: 'u8', type: 'comment', text: 'commented: "Okay but the composition here 🔥"', time: '3d', group: 'This Week' },
  { id: 'n9', userId: 'u4', type: 'follow', text: 'started following you.', time: '4d', group: 'This Week' },
];

function makeThread(userId) {
  const u = byId(userId);
  const lines = [
    { fromMe: false, text: `hey! loved your latest post 😍` },
    { fromMe: true, text: `thank you!! means a lot 🙏` },
    { fromMe: false, text: `how'd you get that shot btw?` },
    { fromMe: true, text: `honestly just got lucky with the light` },
    { fromMe: false, text: `still incredible. teach me your ways` },
  ];
  return lines.map((l, i) => ({ id: `${userId}-m${i}`, ...l, time: `${9 - i}:4${i} PM` }));
}

const CONVERSATIONS = ['u1', 'u3', 'u7', 'u9', 'u6', 'u2'].map((id, i) => ({
  id: `conv-${id}`,
  userId: id,
  messages: makeThread(id),
  unread: i < 2,
  time: i === 0 ? 'now' : `${i}h`,
}));

/* --------------------------------- CONTEXT --------------------------------- */
const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

/* --------------------------------- PRIMITIVES ------------------------------- */
function Logo({ size = 32, withWordmark = true, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className="flex items-center justify-center rounded-[10px] shrink-0 relative overflow-hidden"
        style={{ width: size, height: size, background: GRADIENT }}
      >
        <span className="font-display font-800 text-white select-none" style={{ fontSize: size * 0.58, fontWeight: 800 }}>S</span>
        <div className="absolute inset-0 rounded-[10px]" style={{ boxShadow: 'inset 0 1px 4px rgba(255,255,255,0.35)' }} />
      </div>
      {withWordmark && (
        <span className={`font-display font-bold tracking-tight ${GRADIENT_TEXT_CLASS}`} style={{ backgroundImage: GRADIENT, fontSize: size * 0.62 }}>
          Snapgram
        </span>
      )}
    </div>
  );
}

function GradientRing({ size = 56, seen = false, children }) {
  return (
    <div
      className="rounded-full p-[2.5px] shrink-0"
      style={{ width: size, height: size, background: seen ? '#D4D4D8' : GRADIENT }}
    >
      <div className="w-full h-full rounded-full p-[2px] bg-white dark:bg-[#0B0B0F]" style={{ background: 'inherit' }}>
        <div className="w-full h-full rounded-full bg-white overflow-hidden">{children}</div>
      </div>
    </div>
  );
}

function Avatar({ src, size = 40, ring = false, alt = '' }) {
  const img = <img src={src} alt={alt} className="w-full h-full object-cover rounded-full" />;
  if (!ring) return <div style={{ width: size, height: size }} className="rounded-full overflow-hidden shrink-0 bg-gray-200">{img}</div>;
  return (
    <div className="rounded-full p-[2px] shrink-0" style={{ width: size, height: size, background: GRADIENT }}>
      <div className="w-full h-full rounded-full overflow-hidden border-2 border-white dark:border-[#0B0B0F]">{img}</div>
    </div>
  );
}

function GradientButton({ children, onClick, className = '', disabled, type = 'button' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`font-semibold text-white rounded-xl px-4 py-2.5 text-sm transition-transform active:scale-[0.97] disabled:opacity-50 ${className}`}
      style={{ background: GRADIENT }}
    >
      {children}
    </button>
  );
}

function IconButton({ children, onClick, active, className = '', label }) {
  return (
    <button aria-label={label} onClick={onClick} className={`transition-transform active:scale-90 ${className}`}>
      {children}
    </button>
  );
}

/* ---------------------------------- TOASTS ---------------------------------- */
function ToastStack() {
  const { toasts } = useApp();
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-2 items-center pointer-events-none w-full px-4">
      {toasts.map(t => (
        <div key={t.id} className="sg-slidein pointer-events-auto max-w-xs w-full sm:w-auto flex items-center gap-2 bg-[#15151A] text-white text-sm font-medium px-4 py-2.5 rounded-full shadow-2xl border border-white/10">
          {t.icon}
          <span className="truncate">{t.text}</span>
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- SKELETONS -------------------------------- */
function PostSkeleton({ theme }) {
  return (
    <div className={`w-full max-w-[470px] mx-auto rounded-2xl border ${theme.border} ${theme.card} mb-4 overflow-hidden`}>
      <div className="flex items-center gap-3 p-3">
        <div className={`w-10 h-10 rounded-full ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
        <div className="flex-1 space-y-2">
          <div className={`h-2.5 w-28 rounded ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
          <div className={`h-2 w-16 rounded ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
        </div>
      </div>
      <div className={`w-full aspect-[4/5] ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
      <div className="p-3 space-y-2">
        <div className={`h-3 w-24 rounded ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
        <div className={`h-2.5 w-40 rounded ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
      </div>
    </div>
  );
}

function StorySkeleton({ theme }) {
  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0">
      <div className={`w-16 h-16 rounded-full ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
      <div className={`h-2 w-10 rounded ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
    </div>
  );
}

function GridSkeleton({ theme, n = 9 }) {
  return (
    <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className={`aspect-square ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>
      ))}
    </div>
  );
}

/* ------------------------------ SPLASH SCREEN -------------------------------- */
function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0B0B0F]">
      <div className="relative flex items-center justify-center">
        <div className="absolute w-24 h-24 rounded-full sg-splash-ring" style={{ background: GRADIENT }} />
        <div className="relative sg-pop">
          <Logo size={56} withWordmark={false} />
        </div>
      </div>
      <div className="absolute bottom-16 flex flex-col items-center gap-3">
        <span className="font-display font-bold text-2xl bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Snapgram</span>
        <Loader2 className="w-5 h-5 text-white/40 animate-spin" />
      </div>
    </div>
  );
}

/* ---------------------------------- AUTH PAGES ------------------------------- */
function AuthShell({ children }) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#0B0B0F] px-4 py-10">
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-30 blur-3xl" style={{ background: '#7C3AED' }} />
      <div className="absolute -bottom-32 -right-20 w-96 h-96 rounded-full opacity-30 blur-3xl" style={{ background: '#F97316' }} />
      <div className="absolute top-1/3 right-1/4 w-72 h-72 rounded-full opacity-20 blur-3xl" style={{ background: '#EC4899' }} />
      <div className="relative w-full max-w-sm">{children}</div>
    </div>
  );
}

function LoginPage() {
  const { setAuthStage, login, addToast } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) { setError('Enter a username and password to continue.'); return; }
    setError(''); setLoading(true);
    setTimeout(() => { setLoading(false); login(); addToast('Welcome back to Snapgram 👋'); }, 900);
  };

  return (
    <AuthShell>
      <div className="backdrop-blur-xl bg-white/[0.06] border border-white/10 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <Logo size={44} withWordmark={false} className="mb-3" />
          <h1 className="font-display font-bold text-2xl text-white">Snapgram</h1>
          <p className="text-white/50 text-sm mt-1 font-body">Share your moments, your way.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <input
              value={username} onChange={e => setUsername(e.target.value)}
              placeholder="Username or email" autoComplete="username"
              className="w-full rounded-xl bg-white/[0.07] border border-white/10 text-white placeholder-white/40 px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors font-body"
            />
          </div>
          <div className="relative">
            <input
              value={password} onChange={e => setPassword(e.target.value)}
              type={showPw ? 'text' : 'password'} placeholder="Password" autoComplete="current-password"
              className="w-full rounded-xl bg-white/[0.07] border border-white/10 text-white placeholder-white/40 px-4 py-3 pr-11 text-sm outline-none focus:border-white/30 transition-colors font-body"
            />
            <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {error && <p className="text-[#FF6B81] text-xs font-body">{error}</p>}
          <GradientButton type="submit" className="w-full py-3 mt-2" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Log in'}
          </GradientButton>
        </form>
        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-white/10" /><span className="text-white/30 text-xs font-semibold">OR</span><div className="h-px flex-1 bg-white/10" />
        </div>
        <button onClick={() => { login(); addToast('Signed in as demo explorer 🚀'); }} className="w-full text-center text-sm font-semibold text-white/80 hover:text-white transition-colors font-body">
          Continue as guest
        </button>
        <p className="text-center text-xs text-white/30 mt-6 font-body">Forgot password?</p>
      </div>
      <div className="backdrop-blur-xl bg-white/[0.06] border border-white/10 rounded-2xl p-4 mt-4 text-center">
        <span className="text-white/60 text-sm font-body">Don't have an account? </span>
        <button onClick={() => setAuthStage('signup')} className="text-sm font-semibold bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Sign up</button>
      </div>
    </AuthShell>
  );
}

function SignupPage() {
  const { setAuthStage, login, addToast } = useApp();
  const [form, setForm] = useState({ email: '', name: '', username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.email || !form.name || !form.username || !form.password) { setError('Fill in every field to create your account.'); return; }
    setError(''); setLoading(true);
    setTimeout(() => { setLoading(false); login(); addToast(`Welcome to Snapgram, ${form.name.split(' ')[0]}! 🎉`); }, 1000);
  };

  return (
    <AuthShell>
      <div className="backdrop-blur-xl bg-white/[0.06] border border-white/10 rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-6">
          <Logo size={44} withWordmark={false} className="mb-3" />
          <h1 className="font-display font-bold text-2xl text-white">Join Snapgram</h1>
          <p className="text-white/50 text-sm mt-1 text-center font-body">Sign up to see photos from people you follow.</p>
        </div>
        <form onSubmit={submit} className="space-y-3">
          {[
            { key: 'email', ph: 'Email address', type: 'email' },
            { key: 'name', ph: 'Full name', type: 'text' },
            { key: 'username', ph: 'Username', type: 'text' },
            { key: 'password', ph: 'Password', type: 'password' },
          ].map(f => (
            <input
              key={f.key} value={form[f.key]} onChange={set(f.key)} type={f.type} placeholder={f.ph}
              className="w-full rounded-xl bg-white/[0.07] border border-white/10 text-white placeholder-white/40 px-4 py-3 text-sm outline-none focus:border-white/30 transition-colors font-body"
            />
          ))}
          {error && <p className="text-[#FF6B81] text-xs font-body">{error}</p>}
          <p className="text-[11px] text-white/30 leading-relaxed font-body">
            By signing up, you agree to our Terms, Privacy Policy and Cookie Policy.
          </p>
          <GradientButton type="submit" className="w-full py-3" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Sign up'}
          </GradientButton>
        </form>
      </div>
      <div className="backdrop-blur-xl bg-white/[0.06] border border-white/10 rounded-2xl p-4 mt-4 text-center">
        <span className="text-white/60 text-sm font-body">Have an account? </span>
        <button onClick={() => setAuthStage('login')} className="text-sm font-semibold bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Log in</button>
      </div>
    </AuthShell>
  );
}

/* --------------------------------- STORY VIEWER ------------------------------ */
function StoryViewer() {
  const { storyViewer, closeStory, theme } = useApp();
  const [idx, setIdx] = useState(storyViewer.index);
  const [progress, setProgress] = useState(0);
  useEffect(() => { setIdx(storyViewer.index); setProgress(0); }, [storyViewer.index]);

  useEffect(() => {
    if (!storyViewer.open) return;
    const iv = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          if (idx < STORY_USERS.length - 1) { setIdx(i => i + 1); return 0; }
          closeStory(); return 0;
        }
        return p + 1.4;
      });
    }, 40);
    return () => clearInterval(iv);
  }, [storyViewer.open, idx]);

  if (!storyViewer.open) return null;
  const u = STORY_USERS[idx];

  const goPrev = () => { if (idx > 0) { setIdx(i => i - 1); setProgress(0); } };
  const goNext = () => { if (idx < STORY_USERS.length - 1) { setIdx(i => i + 1); setProgress(0); } else closeStory(); };

  return (
    <div className="fixed inset-0 z-[250] bg-black flex items-center justify-center">
      <button onClick={closeStory} className="absolute top-4 right-4 text-white/80 hover:text-white z-10"><X className="w-7 h-7" /></button>
      <div className="relative w-full max-w-[420px] h-full sm:h-[90vh] sm:rounded-2xl overflow-hidden bg-zinc-900">
        <img src={pic('story-' + u.id, 800, 1400)} alt="" className="w-full h-full object-cover" />
        <div className="absolute top-0 left-0 right-0 p-3">
          <div className="flex gap-1 mb-3">
            {STORY_USERS.map((_, i) => (
              <div key={i} className="flex-1 h-[2.5px] bg-white/30 rounded-full overflow-hidden">
                <div className="h-full bg-white" style={{ width: i < idx ? '100%' : i === idx ? `${progress}%` : '0%' }} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Avatar src={u.avatar} size={32} />
            <span className="text-white text-sm font-semibold font-body">{u.username}</span>
            <span className="text-white/60 text-xs font-body">2h</span>
          </div>
        </div>
        <button onClick={goPrev} className="absolute left-0 top-0 w-1/3 h-full" aria-label="Previous story" />
        <button onClick={goNext} className="absolute right-0 top-0 w-1/3 h-full" aria-label="Next story" />
        <div className="absolute bottom-4 left-3 right-3 flex items-center gap-2">
          <input placeholder={`Reply to ${u.username}...`} className="flex-1 bg-white/10 backdrop-blur-md border border-white/25 rounded-full px-4 py-2 text-sm text-white placeholder-white/60 outline-none font-body" />
          <Heart className="w-6 h-6 text-white" />
          <Send className="w-6 h-6 text-white" />
        </div>
      </div>
      <button onClick={goPrev} className="hidden sm:flex absolute left-6 items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronLeft className="w-5 h-5" /></button>
      <button onClick={goNext} className="hidden sm:flex absolute right-6 items-center justify-center w-10 h-10 rounded-full bg-white/10 text-white hover:bg-white/20"><ChevronRight className="w-5 h-5" /></button>
    </div>
  );
}

/* --------------------------------- STORIES BAR ------------------------------- */
function StoriesBar() {
  const { theme, openStory, loadingPage } = useApp();
  return (
    <div className={`w-full max-w-[470px] mx-auto flex gap-4 overflow-x-auto px-3 py-4 border-b ${theme.border} ${theme.bg2}`}>
      {loadingPage ? (
        Array.from({ length: 7 }).map((_, i) => <StorySkeleton key={i} theme={theme} />)
      ) : (
        <>
          <div className="flex flex-col items-center gap-1.5 shrink-0 w-16">
            <div className="relative">
              <Avatar src={SELF.avatar} size={64} />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white border-2 border-white dark:border-[#0B0B0F]" style={{ background: GRADIENT }}>
                <Plus className="w-3 h-3" />
              </div>
            </div>
            <span className={`text-xs ${theme.sub} truncate w-16 text-center font-body`}>Your story</span>
          </div>
          {STORY_USERS.map((u, i) => (
            <button key={u.id} onClick={() => openStory(i)} className="flex flex-col items-center gap-1.5 shrink-0 w-16">
              <GradientRing size={64}><img src={u.avatar} alt={u.username} className="w-full h-full object-cover" /></GradientRing>
              <span className={`text-xs ${theme.text} truncate w-16 text-center font-body`}>{u.username.split('.')[0]}</span>
            </button>
          ))}
        </>
      )}
    </div>
  );
}

/* ---------------------------------- POST CARD --------------------------------- */
function PostCard({ post }) {
  const { theme, toggleLike, toggleSave, openComments, addToast, openProfile } = useApp();
  const user = byId(post.userId);
  const [showHeart, setShowHeart] = useState(false);
  const [followBtn, setFollowBtn] = useState(post.userId !== SELF.id);
  const lastTap = useRef(0);

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 300) {
      if (!post.liked) toggleLike(post.id);
      setShowHeart(true);
      setTimeout(() => setShowHeart(false), 900);
    }
    lastTap.current = now;
  };

  return (
    <article className={`w-full max-w-[470px] mx-auto rounded-2xl border ${theme.border} ${theme.card} mb-5 overflow-hidden ${theme.shadow}`}>
      <div className="flex items-center justify-between p-3">
        <button onClick={() => openProfile(user.id)} className="flex items-center gap-3">
          <Avatar src={user.avatar} size={38} ring />
          <div className="flex flex-col items-start">
            <span className={`text-sm font-semibold flex items-center gap-1 ${theme.text} font-body`}>
              {user.username} {user.verified && <BadgeCheck className="w-3.5 h-3.5 text-[#7C3AED] fill-[#7C3AED]/20" />}
            </span>
            {post.location && <span className={`text-[11px] ${theme.sub} font-body`}>{post.location}</span>}
          </div>
        </button>
        <MoreHorizontal className={`w-5 h-5 ${theme.sub}`} />
      </div>

      <div className="relative select-none" onClick={handleDoubleTap}>
        <img src={post.img} alt={post.caption} className="w-full aspect-[4/5] object-cover" draggable={false} />
        {showHeart && <Heart className="w-24 h-24 text-white absolute inset-0 m-auto sg-heart-burst drop-shadow-2xl" fill="white" />}
      </div>

      <div className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <IconButton label="Like" onClick={() => toggleLike(post.id)}>
              <Heart className={`w-6 h-6 transition-colors ${post.liked ? 'text-[#EC4899] fill-[#EC4899]' : theme.text}`} />
            </IconButton>
            <IconButton label="Comment" onClick={() => openComments(post)}>
              <MessageCircle className={`w-6 h-6 ${theme.text}`} />
            </IconButton>
            <IconButton label="Share" onClick={() => addToast('Post shared to your story 📤')}>
              <Send className={`w-6 h-6 ${theme.text}`} />
            </IconButton>
          </div>
          <IconButton label="Save" onClick={() => { toggleSave(post.id); addToast(post.saved ? 'Removed from saved' : 'Saved ✔'); }}>
            <Bookmark className={`w-6 h-6 transition-colors ${post.saved ? `${theme.text} fill-current` : theme.text}`} />
          </IconButton>
        </div>
        <p className={`text-sm font-semibold ${theme.text} font-body`}>{post.likes.toLocaleString()} likes</p>
        <p className={`text-sm mt-1 ${theme.text} font-body`}>
          <span className="font-semibold">{user.username}</span> <span className={theme.sub}>{post.caption}</span>
        </p>
        {post.commentsList.length > 0 && (
          <button onClick={() => openComments(post)} className={`text-sm ${theme.sub} mt-1 font-body`}>
            View all {post.commentsList.length} comments
          </button>
        )}
        <div className="flex items-center justify-between mt-2">
          <span className={`text-[11px] uppercase tracking-wide ${theme.subtle} font-body`}>{post.time} ago</span>
          {followBtn && (
            <button onClick={() => { setFollowBtn(false); addToast(`Following ${user.username}`); }} className="text-xs font-semibold bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>
              Follow
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

/* -------------------------------- COMMENTS SHEET ------------------------------ */
function CommentsSheet() {
  const { commentsModal, closeComments, theme, addComment } = useApp();
  const [text, setText] = useState('');
  if (!commentsModal.open) return null;
  const post = commentsModal.post;
  const user = byId(post.userId);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(post.id, text.trim());
    setText('');
  };

  return (
    <div className="fixed inset-0 z-[220] flex items-end sm:items-center justify-center bg-black/60" onClick={closeComments}>
      <div onClick={e => e.stopPropagation()} className={`w-full sm:max-w-md sm:rounded-2xl rounded-t-3xl ${theme.card} max-h-[85vh] flex flex-col sg-slidein`}>
        <div className={`flex items-center justify-between p-4 border-b ${theme.border}`}>
          <span className={`font-semibold ${theme.text} font-body`}>Comments</span>
          <button onClick={closeComments}><X className={`w-5 h-5 ${theme.sub}`} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="flex gap-3">
            <Avatar src={user.avatar} size={32} />
            <p className={`text-sm ${theme.text} font-body`}><span className="font-semibold">{user.username}</span> <span className={theme.sub}>{post.caption}</span></p>
          </div>
          {post.commentsList.map(c => {
            const cu = byId(c.userId);
            return (
              <div key={c.id} className="flex gap-3 items-start">
                <Avatar src={cu.avatar} size={32} />
                <div className="flex-1">
                  <p className={`text-sm ${theme.text} font-body`}><span className="font-semibold">{cu.username}</span> <span className={theme.sub}>{c.text}</span></p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`text-[11px] ${theme.subtle} font-body`}>{c.time}</span>
                    <button className={`text-[11px] font-semibold ${theme.subtle} font-body`}>Reply</button>
                  </div>
                </div>
                <Heart className={`w-3.5 h-3.5 ${theme.subtle} mt-1.5`} />
              </div>
            );
          })}
          {post.commentsList.length === 0 && <p className={`text-sm ${theme.sub} text-center py-6 font-body`}>No comments yet. Start the conversation.</p>}
        </div>
        <form onSubmit={submit} className={`flex items-center gap-3 p-3 border-t ${theme.border}`}>
          <Avatar src={SELF.avatar} size={30} />
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a comment..." className={`flex-1 bg-transparent outline-none text-sm ${theme.text} font-body`} />
          <button type="submit" disabled={!text.trim()} className="text-sm font-semibold disabled:opacity-30 bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Post</button>
        </form>
      </div>
    </div>
  );
}

/* ---------------------------------- CREATE POST -------------------------------- */
function CreatePostModal() {
  const { createOpen, setCreateOpen, addPost, addToast, theme } = useApp();
  const [step, setStep] = useState(1);
  const [imgSeed] = useState(() => Math.floor(Math.random() * 9999));
  const [caption, setCaption] = useState('');
  if (!createOpen) return null;

  const publish = () => {
    addPost(caption || 'New moment ✨', pic('new-' + imgSeed, 1000, 1000));
    addToast('Post shared ✅');
    setCreateOpen(false); setStep(1); setCaption('');
  };

  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/60 p-4">
      <div className={`w-full max-w-md rounded-2xl overflow-hidden ${theme.card} sg-slidein`}>
        <div className={`flex items-center justify-between p-4 border-b ${theme.border}`}>
          <button onClick={() => (step === 1 ? setCreateOpen(false) : setStep(1))} className={`text-sm ${theme.text} font-body`}>{step === 1 ? 'Cancel' : 'Back'}</button>
          <span className={`font-semibold ${theme.text} font-body`}>{step === 1 ? 'Create new post' : 'Write caption'}</span>
          {step === 1 ? (
            <button onClick={() => setStep(2)} className="text-sm font-semibold bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Next</button>
          ) : (
            <button onClick={publish} className="text-sm font-semibold bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>Share</button>
          )}
        </div>
        {step === 1 ? (
          <div className="aspect-square w-full relative">
            <img src={pic('new-' + imgSeed, 1000, 1000)} alt="" className="w-full h-full object-cover" />
            <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-md rounded-full p-2"><Camera className="w-5 h-5 text-white" /></div>
          </div>
        ) : (
          <div className="p-4 flex gap-3">
            <img src={pic('new-' + imgSeed, 1000, 1000)} alt="" className="w-16 h-16 rounded-lg object-cover" />
            <textarea autoFocus value={caption} onChange={e => setCaption(e.target.value)} placeholder="Write a caption..." rows={4} className={`flex-1 outline-none resize-none text-sm bg-transparent ${theme.text} font-body`} />
          </div>
        )}
      </div>
    </div>
  );
}

/* ----------------------------------- HOME PAGE --------------------------------- */
function HomePage() {
  const { posts, loadingPage, theme } = useApp();
  return (
    <div className="pb-6">
      <StoriesBar />
      <div className="pt-4 px-2 sm:px-0">
        {loadingPage ? Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={i} theme={theme} />) : posts.map(p => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  );
}

/* --------------------------------- EXPLORE PAGE -------------------------------- */
function ExplorePage() {
  const { theme, loadingPage, openComments, posts } = useApp();
  const tiles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 24; i++) arr.push({ id: 'ex' + i, img: pic('explore-' + i, 500, i % 5 === 0 ? 700 : 500), tall: i % 5 === 0, likes: Math.floor(Math.random() * 20000) + 200 });
    return arr;
  }, []);
  return (
    <div className="max-w-[935px] mx-auto px-1 pt-3 pb-6">
      {loadingPage ? <GridSkeleton theme={theme} n={18} /> : (
        <div className="grid grid-cols-3 gap-0.5 sm:gap-1.5 auto-rows-[120px] sm:auto-rows-[180px]">
          {tiles.map(t => (
            <button key={t.id} onClick={() => openComments({ ...posts[0] })} className={`relative overflow-hidden group ${t.tall ? 'row-span-2' : ''}`}>
              <img src={t.img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                <span className="text-white text-sm font-semibold flex items-center gap-1 font-body"><Heart className="w-4 h-4 fill-white" /> {t.likes.toLocaleString()}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------------------------- REELS PAGE --------------------------------- */
function ReelCard({ reel }) {
  const { theme, addToast } = useApp();
  const [liked, setLiked] = useState(false);
  const [muted, setMuted] = useState(true);
  const user = byId(reel.userId);
  return (
    <div className="relative w-full h-full snap-start shrink-0 flex items-center justify-center bg-black rounded-2xl overflow-hidden">
      <img src={reel.img} alt={reel.caption} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
      <button onClick={() => setMuted(m => !m)} className="absolute top-4 right-4 text-white/90 bg-black/30 rounded-full p-2">
        {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
      </button>
      <div className="absolute bottom-5 left-4 right-16 text-white">
        <div className="flex items-center gap-2 mb-2">
          <Avatar src={user.avatar} size={32} ring />
          <span className="text-sm font-semibold font-body">{user.username}</span>
          <button className="text-xs font-semibold border border-white/70 rounded px-2 py-0.5 ml-1">Follow</button>
        </div>
        <p className="text-sm font-body">{reel.caption}</p>
      </div>
      <div className="absolute bottom-6 right-3 flex flex-col items-center gap-5 text-white">
        <button onClick={() => setLiked(l => !l)} className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
          <Heart className={`w-7 h-7 ${liked ? 'text-[#EC4899] fill-[#EC4899]' : ''}`} />
          <span className="text-xs font-body">{(reel.likes + (liked ? 1 : 0)).toLocaleString()}</span>
        </button>
        <button className="flex flex-col items-center gap-1">
          <MessageCircle className="w-7 h-7" />
          <span className="text-xs font-body">{reel.comments}</span>
        </button>
        <button onClick={() => addToast('Reel shared 📤')} className="flex flex-col items-center gap-1">
          <Send className="w-7 h-7" />
          <span className="text-xs font-body">{reel.shares}</span>
        </button>
        <Play className="w-6 h-6 opacity-0" />
      </div>
    </div>
  );
}

function ReelsPage() {
  const { theme } = useApp();
  return (
    <div className="h-[calc(100vh-56px)] sm:h-[calc(100vh-64px)] max-w-[420px] mx-auto py-3 px-2 sm:px-0 overflow-y-auto snap-y snap-mandatory space-y-3">
      {REELS.map(r => <div key={r.id} className="h-[calc(100vh-90px)] sm:h-[calc(100vh-100px)]"><ReelCard reel={r} /></div>)}
    </div>
  );
}

/* --------------------------------- SEARCH PAGE --------------------------------- */
function SearchPage() {
  const { theme, openProfile } = useApp();
  const [q, setQ] = useState('');
  const [recent, setRecent] = useState(['nina.cooks', 'kai.surfs', 'zara.art']);
  const results = q.trim() ? USERS.filter(u => u.id !== SELF.id && (u.username.toLowerCase().includes(q.toLowerCase()) || u.name.toLowerCase().includes(q.toLowerCase()))) : [];

  return (
    <div className="max-w-[470px] mx-auto px-3 pt-3 pb-6">
      <div className={`flex items-center gap-2 rounded-xl px-3 py-2.5 border ${theme.input}`}>
        <Search className="w-4 h-4 opacity-50" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" className="flex-1 bg-transparent outline-none text-sm font-body" />
        {q && <button onClick={() => setQ('')}><X className="w-4 h-4 opacity-50" /></button>}
      </div>

      {!q.trim() && (
        <div className="mt-5">
          <div className="flex items-center justify-between mb-3">
            <span className={`text-sm font-semibold ${theme.text} font-body`}>Recent</span>
            <button onClick={() => setRecent([])} className="text-xs font-semibold text-[#7C3AED] font-body">Clear all</button>
          </div>
          <div className="space-y-1">
            {recent.map(uname => {
              const u = USERS.find(x => x.username === uname);
              if (!u) return null;
              return (
                <button key={u.id} onClick={() => openProfile(u.id)} className={`w-full flex items-center gap-3 py-2 rounded-xl px-1 ${theme.hover}`}>
                  <Avatar src={u.avatar} size={44} />
                  <div className="flex flex-col items-start">
                    <span className={`text-sm font-semibold ${theme.text} font-body`}>{u.username}</span>
                    <span className={`text-xs ${theme.sub} font-body`}>{u.name}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {q.trim() && (
        <div className="mt-4 space-y-1">
          {results.length === 0 && <p className={`text-sm ${theme.sub} text-center py-8 font-body`}>No results for "{q}"</p>}
          {results.map(u => (
            <button key={u.id} onClick={() => openProfile(u.id)} className={`w-full flex items-center gap-3 py-2 rounded-xl px-1 ${theme.hover}`}>
              <Avatar src={u.avatar} size={44} />
              <div className="flex flex-col items-start flex-1">
                <span className={`text-sm font-semibold flex items-center gap-1 ${theme.text} font-body`}>{u.username} {u.verified && <BadgeCheck className="w-3.5 h-3.5 text-[#7C3AED]" />}</span>
                <span className={`text-xs ${theme.sub} font-body`}>{u.name} · {u.followers.toLocaleString()} followers</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------ NOTIFICATIONS PAGE ----------------------------- */
function NotifIcon({ type }) {
  const cls = 'w-4 h-4';
  const wrap = (icon, bg) => <div className={`w-6 h-6 rounded-full flex items-center justify-center absolute -bottom-1 -right-1 border-2 border-white dark:border-[#0B0B0F]`} style={{ background: bg }}>{icon}</div>;
  if (type === 'like') return wrap(<Heart className={`${cls} text-white fill-white`} style={{ width: 12, height: 12 }} />, '#EC4899');
  if (type === 'comment') return wrap(<MessageCircle className={`${cls} text-white`} style={{ width: 12, height: 12 }} />, '#7C3AED');
  if (type === 'follow') return wrap(<UserPlus className={`${cls} text-white`} style={{ width: 12, height: 12 }} />, '#F97316');
  return wrap(<AtSign className={`${cls} text-white`} style={{ width: 12, height: 12 }} />, '#3B82F6');
}

function NotificationsPage() {
  const { theme, addToast, loadingPage } = useApp();
  const [following, setFollowing] = useState({});
  const groups = ['New', 'Today', 'This Week'];
  return (
    <div className="max-w-[600px] mx-auto pb-6">
      <div className={`px-4 py-3 border-b ${theme.border}`}><h1 className={`font-display font-bold text-lg ${theme.text}`}>Notifications</h1></div>
      {loadingPage ? (
        <div className="p-4 space-y-4">{Array.from({ length: 6 }).map((_, i) => <div key={i} className={`h-12 rounded-xl ${theme.skeleton} relative overflow-hidden`}><div className="absolute inset-0 sg-shimmer" /></div>)}</div>
      ) : groups.map(g => {
        const items = NOTIFS.filter(n => n.group === g);
        if (!items.length) return null;
        return (
          <div key={g} className="px-4 pt-4">
            <h2 className={`text-sm font-semibold mb-2 ${theme.text} font-body`}>{g}</h2>
            <div className="space-y-1">
              {items.map(n => {
                const u = byId(n.userId);
                return (
                  <div key={n.id} className={`flex items-center gap-3 py-2 rounded-xl px-1 ${theme.hover}`}>
                    <div className="relative shrink-0"><Avatar src={u.avatar} size={44} /><NotifIcon type={n.type} /></div>
                    <p className={`text-sm flex-1 ${theme.text} font-body`}>
                      <span className="font-semibold">{u.username}</span> <span className={theme.sub}>{n.text}</span> <span className={`${theme.subtle} text-xs`}>{n.time}</span>
                    </p>
                    {n.type === 'follow' ? (
                      <button onClick={() => { setFollowing(f => ({ ...f, [n.id]: !f[n.id] })); addToast(following[n.id] ? `Unfollowed ${u.username}` : `Following ${u.username}`); }}
                        className={`text-xs font-semibold rounded-lg px-3 py-1.5 shrink-0 ${following[n.id] ? `border ${theme.border} ${theme.text}` : 'text-white'}`}
                        style={!following[n.id] ? { background: GRADIENT } : {}}>
                        {following[n.id] ? 'Following' : 'Follow'}
                      </button>
                    ) : n.postImg ? (
                      <img src={n.postImg} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------- MESSAGES PAGE -------------------------------- */
function MessagesPage() {
  const { theme, addToast } = useApp();
  const [activeConv, setActiveConv] = useState(null);
  const [draft, setDraft] = useState('');
  const [threads, setThreads] = useState(() => Object.fromEntries(CONVERSATIONS.map(c => [c.id, c.messages])));

  const send = () => {
    if (!draft.trim() || !activeConv) return;
    setThreads(t => ({ ...t, [activeConv.id]: [...t[activeConv.id], { id: Date.now(), fromMe: true, text: draft.trim(), time: 'now' }] }));
    setDraft('');
  };

  if (activeConv) {
    const u = byId(activeConv.userId);
    return (
      <div className="max-w-[600px] mx-auto flex flex-col h-[calc(100vh-56px)] sm:h-[calc(100vh-64px)]">
        <div className={`flex items-center gap-3 px-3 py-3 border-b ${theme.border}`}>
          <button onClick={() => setActiveConv(null)}><ArrowLeft className={`w-5 h-5 ${theme.text}`} /></button>
          <Avatar src={u.avatar} size={36} ring />
          <div className="flex flex-col">
            <span className={`text-sm font-semibold ${theme.text} font-body`}>{u.username}</span>
            <span className={`text-[11px] ${theme.sub} font-body`}>Active now</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <Phone className={`w-5 h-5 ${theme.text}`} />
            <Video className={`w-5 h-5 ${theme.text}`} />
            <Info className={`w-5 h-5 ${theme.text}`} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {threads[activeConv.id].map(m => (
            <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-sm font-body ${m.fromMe ? 'text-white' : `${theme.cardAlt} ${theme.text}`}`} style={m.fromMe ? { background: GRADIENT } : {}}>
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className={`flex items-center gap-2 p-3 border-t ${theme.border}`}>
          <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} placeholder="Message..." className={`flex-1 rounded-full px-4 py-2.5 text-sm outline-none border ${theme.input}`} />
          <button onClick={send} disabled={!draft.trim()} className="disabled:opacity-30"><Send className="w-5 h-5 text-[#7C3AED]" /></button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto pb-6">
      <div className={`flex items-center justify-between px-4 py-3 border-b ${theme.border}`}>
        <h1 className={`font-display font-bold text-lg ${theme.text}`}>Messages</h1>
        <Edit3 className={`w-5 h-5 ${theme.text}`} onClick={() => addToast('Starting a new message')} />
      </div>
      <div className="px-2 py-2">
        {CONVERSATIONS.map(c => {
          const u = byId(c.userId);
          const last = threads[c.id][threads[c.id].length - 1];
          return (
            <button key={c.id} onClick={() => setActiveConv(c)} className={`w-full flex items-center gap-3 py-2.5 px-2 rounded-xl ${theme.hover}`}>
              <Avatar src={u.avatar} size={52} ring />
              <div className="flex-1 text-left min-w-0">
                <span className={`text-sm font-semibold ${theme.text} font-body`}>{u.username}</span>
                <p className={`text-xs truncate ${c.unread ? theme.text + ' font-semibold' : theme.sub} font-body`}>{last.fromMe ? 'You: ' : ''}{last.text}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`text-[11px] ${theme.subtle} font-body`}>{c.time}</span>
                {c.unread && <div className="w-2.5 h-2.5 rounded-full" style={{ background: GRADIENT }} />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------------------------- PROFILE PAGE --------------------------------- */
function ProfilePage({ userId }) {
  const { theme, posts, savedIds, navigate, openProfile, loadingPage } = useApp();
  const isSelf = userId === SELF.id;
  const user = byId(userId);
  const [tab, setTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(!isSelf);
  const { addToast } = useApp();

  const myPosts = posts.filter(p => p.userId === userId);
  const savedPosts = posts.filter(p => savedIds.includes(p.id));

  return (
    <div className="max-w-[640px] mx-auto pb-6">
      <div className={`flex items-center justify-between px-4 py-3 border-b ${theme.border} sm:hidden`}>
        <span className={`font-semibold ${theme.text} font-body`}>{user.username}</span>
        {isSelf && <Settings className={`w-5 h-5 ${theme.text}`} onClick={() => navigate('settings')} />}
      </div>
      <div className="p-5">
        <div className="flex items-center gap-6">
          <Avatar src={user.avatar} size={86} ring />
          <div className="flex-1 flex justify-around text-center">
            {[['posts', user.posts], ['followers', user.followers], ['following', user.following]].map(([label, val]) => (
              <div key={label} className="flex flex-col">
                <span className={`font-bold ${theme.text} font-body`}>{typeof val === 'number' && val > 999 ? (val / 1000).toFixed(1) + 'k' : val}</span>
                <span className={`text-xs ${theme.sub} font-body capitalize`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <p className={`text-sm font-semibold flex items-center gap-1 ${theme.text} font-body`}>{user.name} {user.verified && <BadgeCheck className="w-4 h-4 text-[#7C3AED]" />}</p>
          <p className={`text-sm whitespace-pre-line ${theme.sub} font-body mt-0.5`}>{user.bio}</p>
          {user.website && <a className="text-sm font-semibold text-[#7C3AED] flex items-center gap-1 mt-1 font-body"><Link2 className="w-3.5 h-3.5" />{user.website}</a>}
        </div>
        <div className="flex gap-2 mt-4">
          {isSelf ? (
            <>
              <button onClick={() => navigate('editProfile')} className={`flex-1 rounded-xl py-2 text-sm font-semibold border ${theme.border} ${theme.text} font-body`}>Edit profile</button>
              <button onClick={() => navigate('settings')} className={`rounded-xl py-2 px-3 text-sm font-semibold border ${theme.border} ${theme.text} font-body`}>Share profile</button>
            </>
          ) : (
            <>
              <button onClick={() => { setIsFollowing(f => !f); addToast(isFollowing ? `Unfollowed ${user.username}` : `Following ${user.username}`); }}
                className={`flex-1 rounded-xl py-2 text-sm font-semibold font-body ${isFollowing ? `border ${theme.border} ${theme.text}` : 'text-white'}`}
                style={!isFollowing ? { background: GRADIENT } : {}}>
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className={`flex-1 rounded-xl py-2 text-sm font-semibold border ${theme.border} ${theme.text} font-body`}>Message</button>
            </>
          )}
        </div>
      </div>

      <div className={`flex border-t ${theme.border}`}>
        {(isSelf ? [['posts', Grid3x3, 'Posts'], ['saved', Bookmark, 'Saved']] : [['posts', Grid3x3, 'Posts']]).map(([key, Icon, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold uppercase tracking-wide border-t-2 font-body ${tab === key ? `border-current ${theme.text}` : `border-transparent ${theme.subtle}`}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {loadingPage ? <GridSkeleton theme={theme} /> : (
        <div className="grid grid-cols-3 gap-0.5 sm:gap-1">
          {(tab === 'posts' ? myPosts : savedPosts).map(p => (
            <div key={p.id} className="aspect-square relative overflow-hidden group">
              <img src={p.img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100">
                <span className="text-white text-xs font-semibold flex items-center gap-1 font-body"><Heart className="w-3.5 h-3.5 fill-white" />{p.likes.toLocaleString()}</span>
                <span className="text-white text-xs font-semibold flex items-center gap-1 font-body"><MessageCircle className="w-3.5 h-3.5 fill-white" />{p.commentsList.length}</span>
              </div>
            </div>
          ))}
          {(tab === 'posts' ? myPosts : savedPosts).length === 0 && (
            <div className="col-span-3 py-16 flex flex-col items-center gap-2">
              <div className={`w-14 h-14 rounded-full border-2 ${theme.border} flex items-center justify-center`}><Bookmark className={`w-6 h-6 ${theme.subtle}`} /></div>
              <p className={`text-sm ${theme.sub} font-body`}>Nothing here yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* --------------------------------- EDIT PROFILE PAGE ------------------------------ */
function EditProfilePage() {
  const { theme, navigate, addToast } = useApp();
  const [form, setForm] = useState({ name: SELF.name, username: SELF.username, bio: SELF.bio, website: SELF.website, private: SELF.private });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target?.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = () => { addToast('Profile updated ✅'); navigate('profile'); };

  return (
    <div className="max-w-[560px] mx-auto pb-10">
      <div className={`flex items-center justify-between px-4 py-3 border-b ${theme.border}`}>
        <button onClick={() => navigate('profile')}><ArrowLeft className={`w-5 h-5 ${theme.text}`} /></button>
        <span className={`font-semibold ${theme.text} font-body`}>Edit profile</span>
        <button onClick={save} className="text-sm font-semibold text-[#7C3AED] font-body">Done</button>
      </div>
      <div className="flex flex-col items-center py-6 gap-2">
        <Avatar src={SELF.avatar} size={80} ring />
        <button onClick={() => addToast('Choose a new photo')} className="text-sm font-semibold text-[#7C3AED] font-body">Change profile photo</button>
      </div>
      <div className="px-5 space-y-4">
        {[
          { key: 'name', label: 'Name' },
          { key: 'username', label: 'Username' },
          { key: 'website', label: 'Website' },
        ].map(f => (
          <div key={f.key}>
            <label className={`text-xs font-semibold ${theme.sub} font-body`}>{f.label}</label>
            <input value={form[f.key]} onChange={set(f.key)} className={`w-full mt-1 rounded-xl px-3.5 py-2.5 text-sm outline-none border ${theme.input} font-body`} />
          </div>
        ))}
        <div>
          <label className={`text-xs font-semibold ${theme.sub} font-body`}>Bio</label>
          <textarea value={form.bio} onChange={set('bio')} rows={3} className={`w-full mt-1 rounded-xl px-3.5 py-2.5 text-sm outline-none border resize-none ${theme.input} font-body`} />
        </div>
        <div className={`flex items-center justify-between rounded-xl border ${theme.border} px-3.5 py-3`}>
          <div className="flex items-center gap-2"><Lock className={`w-4 h-4 ${theme.text}`} /><span className={`text-sm font-semibold ${theme.text} font-body`}>Private account</span></div>
          <button onClick={() => setForm(f => ({ ...f, private: !f.private }))} className={`w-11 h-6 rounded-full transition-colors relative ${form.private ? '' : theme.cardAlt}`} style={form.private ? { background: GRADIENT } : {}}>
            <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${form.private ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------- SETTINGS PAGE -------------------------------- */
function SettingsRow({ icon: Icon, label, sub, right, onClick, danger }) {
  const { theme } = useApp();
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3.5 px-4 py-3.5 ${theme.hover} rounded-xl`}>
      <Icon className={`w-5 h-5 ${danger ? 'text-red-500' : theme.text}`} />
      <div className="flex-1 text-left">
        <p className={`text-sm font-semibold font-body ${danger ? 'text-red-500' : theme.text}`}>{label}</p>
        {sub && <p className={`text-xs ${theme.sub} font-body`}>{sub}</p>}
      </div>
      {right}
    </button>
  );
}

function SettingsPage() {
  const { theme, dark, setDark, navigate, addToast, logout } = useApp();
  const [priv, setPriv] = useState(false);
  const [notifOn, setNotifOn] = useState(true);
  const Toggle = ({ on, onClick }) => (
    <button onClick={onClick} className={`w-11 h-6 rounded-full transition-colors relative ${on ? '' : theme.cardAlt}`} style={on ? { background: GRADIENT } : {}}>
      <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${on ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );

  return (
    <div className="max-w-[560px] mx-auto pb-10">
      <div className={`flex items-center gap-3 px-4 py-3 border-b ${theme.border}`}>
        <button onClick={() => navigate('profile')}><ArrowLeft className={`w-5 h-5 ${theme.text}`} /></button>
        <span className={`font-semibold ${theme.text} font-body`}>Settings</span>
      </div>

      <div className="p-3 space-y-1">
        <p className={`text-xs font-semibold uppercase tracking-wide px-4 pt-3 pb-1 ${theme.subtle} font-body`}>Account</p>
        <SettingsRow icon={User} label="Edit profile" sub="Name, bio, website" onClick={() => navigate('editProfile')} />
        <SettingsRow icon={Lock} label="Private account" sub={priv ? 'Only followers can see your posts' : 'Anyone can see your posts'} onClick={() => setPriv(p => !p)} right={<Toggle on={priv} onClick={() => setPriv(p => !p)} />} />
        <SettingsRow icon={ShieldCheck} label="Security" sub="Password, two-factor authentication" onClick={() => addToast('Security settings opened')} />

        <p className={`text-xs font-semibold uppercase tracking-wide px-4 pt-4 pb-1 ${theme.subtle} font-body`}>Preferences</p>
        <SettingsRow icon={dark ? Sun : Moon} label="Dark mode" sub={dark ? 'On' : 'Off'} onClick={() => setDark(d => !d)} right={<Toggle on={dark} onClick={() => setDark(d => !d)} />} />
        <SettingsRow icon={Bell} label="Notifications" sub={notifOn ? 'On' : 'Off'} onClick={() => setNotifOn(n => !n)} right={<Toggle on={notifOn} onClick={() => setNotifOn(n => !n)} />} />
        <SettingsRow icon={Palette} label="Language" sub="English" onClick={() => addToast('Language menu opened')} />

        <p className={`text-xs font-semibold uppercase tracking-wide px-4 pt-4 pb-1 ${theme.subtle} font-body`}>Support</p>
        <SettingsRow icon={HelpCircle} label="Help center" onClick={() => addToast('Opening help center')} />
        <SettingsRow icon={Info} label="About Snapgram" sub="Version 1.0.0" onClick={() => addToast('Snapgram — share your moments, your way.')} />

        <p className={`text-xs font-semibold uppercase tracking-wide px-4 pt-4 pb-1 ${theme.subtle} font-body`}>Actions</p>
        <SettingsRow icon={LogOut} label="Log out" danger onClick={logout} />
      </div>
    </div>
  );
}

/* ------------------------------------- SAVED PAGE ---------------------------------- */
function SavedPage() {
  const { theme, posts, savedIds, loadingPage } = useApp();
  const savedPosts = posts.filter(p => savedIds.includes(p.id));
  return (
    <div className="max-w-[640px] mx-auto pb-6">
      <div className={`px-4 py-3 border-b ${theme.border}`}><h1 className={`font-display font-bold text-lg ${theme.text}`}>Saved</h1></div>
      {loadingPage ? <GridSkeleton theme={theme} /> : savedPosts.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20">
          <div className={`w-16 h-16 rounded-full border-2 ${theme.border} flex items-center justify-center`}><Bookmark className={`w-7 h-7 ${theme.subtle}`} /></div>
          <p className={`font-semibold ${theme.text} font-body`}>No saved posts yet</p>
          <p className={`text-sm ${theme.sub} font-body`}>Tap the bookmark icon on any post to save it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-0.5 sm:gap-1 pt-1">
          {savedPosts.map(p => (
            <div key={p.id} className="aspect-square relative overflow-hidden group">
              <img src={p.img} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------ SHELL / NAV ----------------------------------- */
const NAV_ITEMS = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'search', label: 'Search', icon: Search },
  { key: 'explore', label: 'Explore', icon: Compass },
  { key: 'reels', label: 'Reels', icon: Film },
  { key: 'messages', label: 'Messages', icon: Send },
  { key: 'notifications', label: 'Notifications', icon: Heart },
];

function Sidebar() {
  const { page, navigate, theme, dark, createOpenSetter, setCreateOpen, openProfile } = useApp();
  return (
    <aside className={`hidden md:flex flex-col w-64 shrink-0 h-screen sticky top-0 border-r ${theme.border} ${theme.bg2} px-3 py-6`}>
      <button onClick={() => navigate('home')} className="px-3 mb-8"><Logo size={30} /></button>
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon; const active = page === item.key;
          return (
            <button key={item.key} onClick={() => navigate(item.key)} className={`flex items-center gap-4 px-3 py-3 rounded-xl text-[15px] font-body transition-colors ${active ? `${theme.text} font-bold` : `${theme.sub} ${theme.hover}`}`}>
              <Icon className="w-6 h-6" strokeWidth={active ? 2.4 : 1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button onClick={() => setCreateOpen(true)} className={`flex items-center gap-4 px-3 py-3 rounded-xl text-[15px] font-body ${theme.sub} ${theme.hover}`}>
          <PlusSquare className="w-6 h-6" strokeWidth={1.8} /><span>Create</span>
        </button>
        <button onClick={() => openProfile(SELF.id)} className={`flex items-center gap-4 px-3 py-3 rounded-xl text-[15px] font-body ${page === 'profile' ? `${theme.text} font-bold` : `${theme.sub} ${theme.hover}`}`}>
          <Avatar src={SELF.avatar} size={26} /><span>Profile</span>
        </button>
      </nav>
      <div className="mt-auto">
        <button onClick={() => navigate('settings')} className={`flex items-center gap-4 px-3 py-3 rounded-xl text-[15px] font-body ${theme.sub} ${theme.hover}`}>
          <Settings className="w-6 h-6" strokeWidth={1.8} /><span>Settings</span>
        </button>
      </div>
    </aside>
  );
}

function TopNav() {
  const { theme, navigate, page } = useApp();
  return (
    <header className={`md:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b backdrop-blur-xl ${theme.border} ${theme.bg2}/80`}>
      <Logo size={26} />
      <div className="flex items-center gap-5">
        <button onClick={() => navigate('notifications')}><Heart className={`w-6 h-6 ${theme.text}`} strokeWidth={page === 'notifications' ? 2.4 : 1.8} /></button>
        <button onClick={() => navigate('messages')}><Send className={`w-6 h-6 ${theme.text}`} strokeWidth={page === 'messages' ? 2.4 : 1.8} /></button>
      </div>
    </header>
  );
}

function BottomNav() {
  const { page, navigate, theme, setCreateOpen, openProfile } = useApp();
  const items = [
    { key: 'home', icon: Home },
    { key: 'search', icon: Search },
    { key: 'create', icon: Plus },
    { key: 'reels', icon: Film },
    { key: 'profile', icon: 'avatar' },
  ];
  return (
    <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t backdrop-blur-xl py-2.5 ${theme.border} ${theme.bg2}/90`}>
      {items.map(item => {
        if (item.key === 'create') {
          return (
            <button key={item.key} onClick={() => setCreateOpen(true)} className="w-9 h-9 rounded-lg flex items-center justify-center text-white" style={{ background: GRADIENT }}>
              <Plus className="w-5 h-5" />
            </button>
          );
        }
        if (item.key === 'profile') {
          return (
            <button key={item.key} onClick={() => openProfile(SELF.id)} className={`p-0.5 rounded-full ${page === 'profile' ? 'ring-2 ring-offset-2' : ''}`} style={page === 'profile' ? { ringColor: '#7C3AED' } : {}}>
              <Avatar src={SELF.avatar} size={26} />
            </button>
          );
        }
        const Icon = item.icon; const active = page === item.key;
        return (
          <button key={item.key} onClick={() => navigate(item.key)}>
            <Icon className={`w-6 h-6 ${theme.text}`} strokeWidth={active ? 2.6 : 1.8} />
          </button>
        );
      })}
    </nav>
  );
}

/* ----------------------------------------- APP ROOT ---------------------------------------- */
export default function App() {
  const [booted, setBooted] = useState(false);
  const [authStage, setAuthStage] = useState('login');
  const [authed, setAuthed] = useState(false);
  const [dark, setDark] = useState(true);
  const [page, setPage] = useState('home');
  const [viewedUserId, setViewedUserId] = useState(SELF.id);
  const [loadingPage, setLoadingPage] = useState(false);
  const [posts, setPosts] = useState(POSTS);
  const [savedIds, setSavedIds] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [storyViewer, setStoryViewer] = useState({ open: false, index: 0 });
  const [commentsModal, setCommentsModal] = useState({ open: false, post: null });
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => { const t = setTimeout(() => setBooted(true), 1500); return () => clearTimeout(t); }, []);

  const theme = useTheme(dark);

  const addToast = useCallback((text, icon = null) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, text, icon }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2600);
  }, []);

  const navigate = useCallback((p) => {
    setPage(p);
    setLoadingPage(true);
    setTimeout(() => setLoadingPage(false), 550);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProfile = useCallback((userId) => { setViewedUserId(userId); navigate('profile'); }, [navigate]);

  const toggleLike = useCallback((postId) => {
    setPosts(ps => ps.map(p => p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p));
  }, []);

  const toggleSave = useCallback((postId) => {
    setPosts(ps => ps.map(p => p.id === postId ? { ...p, saved: !p.saved } : p));
    setSavedIds(ids => ids.includes(postId) ? ids.filter(i => i !== postId) : [...ids, postId]);
  }, []);

  const addComment = useCallback((postId, text) => {
    setPosts(ps => ps.map(p => p.id === postId ? { ...p, commentsList: [...p.commentsList, { id: 'c-new-' + Date.now(), userId: SELF.id, text, time: 'now' }] } : p));
    setCommentsModal(m => m.post && m.post.id === postId ? { ...m, post: { ...m.post, commentsList: [...m.post.commentsList, { id: 'tmp', userId: SELF.id, text, time: 'now' }] } } : m);
  }, []);

  const addPost = useCallback((caption, img) => {
    setPosts(ps => [{ id: 'p-new-' + Date.now(), userId: SELF.id, img, caption, location: '', likes: 0, time: 'now', liked: false, saved: false, commentsList: [] }, ...ps]);
  }, []);

  const openStory = useCallback((index) => setStoryViewer({ open: true, index }), []);
  const closeStory = useCallback(() => setStoryViewer({ open: false, index: 0 }), []);
  const openComments = useCallback((post) => setCommentsModal({ open: true, post: posts.find(p => p.id === post.id) || post }), [posts]);
  const closeComments = useCallback(() => setCommentsModal({ open: false, post: null }), []);

  const login = useCallback(() => { setAuthed(true); navigate('home'); }, [navigate]);
  const logout = useCallback(() => { setAuthed(false); setAuthStage('login'); setPage('home'); }, []);

  // keep comments modal post in sync with global posts state (likes count etc.)
  useEffect(() => {
    if (commentsModal.open) {
      const fresh = posts.find(p => p.id === commentsModal.post?.id);
      if (fresh) setCommentsModal(m => ({ ...m, post: fresh }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [posts]);

  const ctxValue = useMemo(() => ({
    theme, dark, setDark, authStage, setAuthStage, login, logout,
    page, navigate, viewedUserId, openProfile, loadingPage,
    posts, savedIds, toggleLike, toggleSave, addComment, addPost,
    toasts, addToast, storyViewer, openStory, closeStory,
    commentsModal, openComments, closeComments, createOpen, setCreateOpen,
  }), [theme, dark, authStage, login, logout, page, navigate, viewedUserId, openProfile, loadingPage,
      posts, savedIds, toggleLike, toggleSave, addComment, addPost, toasts, addToast,
      storyViewer, openStory, closeStory, commentsModal, openComments, closeComments, createOpen]);

  if (!booted) return <SplashScreen />;

  if (!authed) {
    return (
      <AppContext.Provider value={ctxValue}>
        <ToastStack />
        {authStage === 'login' ? <LoginPage /> : <SignupPage />}
      </AppContext.Provider>
    );
  }

  const renderPage = () => {
    switch (page) {
      case 'home': return <HomePage />;
      case 'explore': return <ExplorePage />;
      case 'reels': return <ReelsPage />;
      case 'search': return <SearchPage />;
      case 'notifications': return <NotificationsPage />;
      case 'messages': return <MessagesPage />;
      case 'profile': return <ProfilePage userId={viewedUserId} />;
      case 'editProfile': return <EditProfilePage />;
      case 'settings': return <SettingsPage />;
      case 'saved': return <SavedPage />;
      default: return <HomePage />;
    }
  };

  return (
    <AppContext.Provider value={ctxValue}>
      <div className={`min-h-screen font-body ${theme.bg} ${theme.text}`}>
        <ToastStack />
        <StoryViewer />
        <CommentsSheet />
        <CreatePostModal />
        <div className="flex max-w-[1200px] mx-auto">
          <Sidebar />
          <div className="flex-1 min-w-0">
            <TopNav />
            <main className="pb-20 md:pb-8 pt-1">{renderPage()}</main>
          </div>
        </div>
        <BottomNav />
      </div>
    </AppContext.Provider>
  );
}
