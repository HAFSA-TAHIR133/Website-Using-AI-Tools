import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Info, 
  Star, 
  Search, 
  User as UserIcon, 
  Home as HomeIcon, 
  Tv, 
  Film, 
  Grid, 
  Heart, 
  X,
  Send,
  ArrowRight,
  TrendingUp,
  Award,
  Zap,
  LogIn,
  LogOut,
  Mail,
  Lock,
  UserPlus,
  Plus,
  Trash2
} from 'lucide-react';
import { cn } from './lib/utils';
import { DRAMAS, type Drama, type Review } from './types';
import { getRecommendations } from './services/geminiService';
import { auth, db } from './firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  type User as FirebaseUser
} from 'firebase/auth';
import { 
  ref,
  get,
  set,
  update,
  onValue
} from 'firebase/database';

// --- Error Handling ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirebaseErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirebaseError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirebaseErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };
  console.error('Firebase Error: ', JSON.stringify(errInfo));
  return errInfo;
}

// --- State Helpers ---
const STORAGE_KEY_HISTORY = 'hallyu_history';
const STORAGE_KEY_MYLIST = 'hallyu_mylist';
const STORAGE_KEY_REVIEWS = 'hallyu_reviews';
const ADMIN_EMAIL = 'hafsa123@gmail.com';

const getLocalHistory = () => {
  const data = localStorage.getItem(STORAGE_KEY_HISTORY);
  return data ? JSON.parse(data) : [];
};

const getLocalMyList = () => {
  const data = localStorage.getItem(STORAGE_KEY_MYLIST);
  return data ? JSON.parse(data) : [];
};

const getLocalReviews = (): Review[] => {
  const data = localStorage.getItem(STORAGE_KEY_REVIEWS);
  return data ? JSON.parse(data) : [];
};

// --- Components ---

const Navbar = ({ 
  user, 
  onSearch, 
  currentPage, 
  onPageChange, 
  onOpenAuth 
}: { 
  user: FirebaseUser | null;
  onSearch: (q: string) => void; 
  currentPage: string; 
  onPageChange: (p: string) => void;
  onOpenAuth: () => void;
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    onSearch(e.target.value);
  };

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'dramas', label: 'K-Dramas' },
    { id: 'movies', label: 'Movies' },
    { id: 'mylist', label: 'My List' },
  ];

  if (user?.email === ADMIN_EMAIL) {
    navItems.push({ id: 'admin', label: 'Admin Dashboard' });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-10 py-0 h-[70px] bg-gradient-to-b from-black/80 to-transparent">
      <div className="flex items-center gap-10">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onPageChange('home')}>
          <span className="text-2xl font-extrabold tracking-[2px] text-primary uppercase">Seoul Stream</span>
        </div>
        
        <ul className="hidden md:flex items-center gap-[30px] text-sm font-medium">
          {navItems.map((item) => (
            <li 
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                "cursor-pointer transition-colors pb-1 border-b-2 hover:text-white",
                currentPage === item.id ? "text-white border-primary" : "text-white/70 border-transparent"
              )}
            >
              {item.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-6">
        <div className={cn(
          "flex items-center bg-white/10 border border-white/10 rounded-full px-4 py-2 transition-all duration-300",
          searchOpen ? "w-[240px] opacity-100" : "w-[40px] opacity-100"
        )}>
          <Search size={14} className="text-text-dim flex-shrink-0" onClick={() => setSearchOpen(!searchOpen)} />
          <input 
            type="text" 
            placeholder="Search titles, actors..." 
            className={cn(
              "bg-transparent border-none focus:ring-0 text-xs w-full ml-2 placeholder:text-text-dim text-white outline-none transition-all duration-300",
              !searchOpen && "opacity-0 w-0 ml-0"
            )}
            value={query}
            onChange={handleSearchChange}
          />
        </div>

        <div className="relative">
          {user ? (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1.5 hover:bg-white/10 rounded-full transition-colors border border-white/10"
              >
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-[10px] font-bold">
                  {user.email?.[0].toUpperCase()}
                </div>
              </button>
              
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full right-0 mt-3 w-48 glass-panel rounded-xl py-2 shadow-2xl border border-white/10 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-2 border-b border-white/5 mb-1">
                      <p className="text-[10px] text-text-dim font-bold uppercase tracking-wider">Account</p>
                      <p className="text-xs font-semibold truncate text-white/90">{user.email}</p>
                    </div>
                    <button 
                      onClick={() => {
                        signOut(auth);
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <LogOut size={14} />
                      Log Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button 
              onClick={onOpenAuth}
              className="flex items-center gap-2 bg-primary hover:bg-red-700 px-4 py-2 rounded-full text-xs font-bold transition-all shadow-accent-glow"
            >
              <LogIn size={14} />
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const AuthModal = ({ onClose }: { onClose: () => void }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        // Initialize user data in RTDB
        await set(ref(db, 'users/' + userCredential.user.uid), {
          email: userCredential.user.email,
          myList: [],
          updatedAt: new Date().toISOString()
        });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-surface w-full max-w-md rounded-2xl p-8 border border-white/10 shadow-3xl relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-text-dim hover:text-white transition-colors">
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/20">
            {isLogin ? <LogIn className="text-primary" size={28} /> : <UserPlus className="text-primary" size={28} />}
          </div>
          <h2 className="text-2xl font-bold tracking-tight mb-2">
            {isLogin ? 'Welcome Back' : 'Join Seoul Stream'}
          </h2>
          <p className="text-sm text-text-dim">
            {isLogin ? 'Login to continue your K-Drama journey' : 'Start your limitless journey across Korean cinema'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-1.5 font-bold uppercase tracking-widest text-[10px] text-primary">Email Address</div>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" size={16} />
            <input 
              type="email" 
              required
              placeholder="jihoon@example.com"
              className="w-full bg-surface-light border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-primary/50 transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5 font-bold uppercase tracking-widest text-[10px] text-primary">Password</div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" size={16} />
            <input 
              type="password" 
              required
              placeholder="••••••••"
              className="w-full bg-surface-light border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-sm outline-none focus:border-primary/50 transition-colors"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-medium">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary hover:bg-red-700 disabled:opacity-50 py-4 rounded-xl font-bold text-sm transition-all shadow-accent-glow mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                {isLogin ? 'Sign In' : 'Create Account'}
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-text-dim">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="ml-2 text-primary font-bold hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </motion.div>
  );
};

const ShowCard = ({ drama, onClick }: { drama: Drama; onClick: () => void; key?: string }) => {
  const [imgSrc, setImgSrc] = useState(`https://wsrv.nl/?url=${encodeURIComponent(drama.imageUrl)}&w=400&h=600&fit=cover`);
  const fallbackUrl = `https://picsum.photos/seed/${drama.id}/600/900`;

  return (
    <motion.div 
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      layout
      className="flex-shrink-0 w-44 md:w-52 cursor-pointer group"
      onClick={onClick}
    >
      <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-surface border border-white/5 shadow-lg group-hover:border-white/20 transition-colors">
        <img 
          src={imgSrc} 
          alt={drama.title}
          referrerPolicy="no-referrer"
          onError={() => setImgSrc(fallbackUrl)}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-300"
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent flex flex-col justify-end p-4">
          <h4 className="font-bold text-xs uppercase tracking-wide truncate group-hover:text-primary transition-colors">{drama.title}</h4>
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-1">
              <Star size={10} className="text-yellow-500 fill-yellow-500" />
              <span className="text-[10px] text-text-dim">★ {drama.rating}</span>
            </div>
            <span className="text-[10px] text-text-dim uppercase tracking-tighter truncate max-w-[60px]">{drama.genres[0]}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const Section = ({ title, icon: Icon, shows, onShowClick, viewAll = true }: { title: string; icon: any; shows: Drama[]; onShowClick: (d: Drama) => void; viewAll?: boolean; key?: string }) => {
  if (shows.length === 0) return null;

  return (
    <section className="px-10 mb-10">
      <div className="flex items-center justify-between mb-4 items-end">
        <h2 className="text-lg font-semibold tracking-[0.5px]">{title}</h2>
        {viewAll && (
          <button className="text-xs text-text-dim hover:text-white transition-colors">
            View All
          </button>
        )}
      </div>
      <div className="flex gap-6 overflow-x-auto no-scrollbar pb-4 scroll-smooth">
        {shows.map((show) => (
          <ShowCard key={show.id} drama={show} onClick={() => onShowClick(show)} />
        ))}
      </div>
    </section>
  );
};

// --- Admin Dashboard ---
const AdminDashboard = ({ 
  usersCount, 
  dramas, 
  onAddShow, 
  onRemoveShow 
}: { 
  usersCount: number; 
  dramas: Drama[];
  onAddShow: (d: any) => void;
  onRemoveShow: (id: string) => void;
}) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    year: new Date().getFullYear(),
    rating: 9.0,
    status: 'Trending',
    description: '',
    genres: '',
    bannerUrl: '',
    imageUrl: '',
    episodes: 16,
    type: 'Drama'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newShow = {
      ...formData,
      id: formData.title.toLowerCase().replace(/\s+/g, '-'),
      genres: formData.genres.split(',').map(g => g.trim()),
      rating: Number(formData.rating),
      year: Number(formData.year),
      episodes: Number(formData.episodes)
    };
    onAddShow(newShow);
    setShowForm(false);
    setFormData({
      title: '',
      year: new Date().getFullYear(),
      rating: 9.0,
      status: 'Trending',
      description: '',
      genres: '',
      bannerUrl: '',
      imageUrl: '',
      episodes: 16,
      type: 'Drama'
    });
  };

  return (
    <div className="pt-[100px] px-10 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white/5 border border-white/10 p-8 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-text-dim text-sm uppercase tracking-wider mb-1">Total Users</p>
            <h3 className="text-4xl font-bold">{usersCount}</h3>
          </div>
          <UserIcon className="w-12 h-12 text-primary opacity-50" />
        </div>
        <div className="bg-white/5 border border-white/10 p-8 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-text-dim text-sm uppercase tracking-wider mb-1">Available Shows</p>
            <h3 className="text-4xl font-bold">{dramas.length}</h3>
          </div>
          <Grid className="w-12 h-12 text-primary opacity-50" />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-xl font-bold">Manage Content</h2>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-primary hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
          >
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? 'Cancel' : 'Add New Show'}
          </button>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleSubmit}
              className="p-8 bg-white/5 border-b border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Title</label>
                <input 
                  required
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                  placeholder="e.g. My Demon"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Type</label>
                <select 
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value as any})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                >
                  <option value="Drama">K-Drama</option>
                  <option value="Movie">Movie</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Genres (comma separated)</label>
                <input 
                  required
                  value={formData.genres}
                  onChange={e => setFormData({...formData, genres: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                  placeholder="Romance, Comedy"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Year</label>
                <input 
                  type="number"
                  value={formData.year}
                  onChange={e => setFormData({...formData, year: Number(e.target.value)})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Rating</label>
                <input 
                  type="number"
                  step="0.1"
                  value={formData.rating}
                  onChange={e => setFormData({...formData, rating: Number(e.target.value)})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Status</label>
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                >
                  <option value="Trending">Trending</option>
                  <option value="Completed">Completed</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
              </div>
              <div className="md:col-span-2 lg:col-span-3 space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Description</label>
                <textarea 
                  required
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm resize-none"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Banner URL</label>
                <input 
                  required
                  value={formData.bannerUrl}
                  onChange={e => setFormData({...formData, bannerUrl: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs uppercase tracking-wider text-text-dim font-bold">Poster URL</label>
                <input 
                  required
                  value={formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-lg p-3 outline-none focus:border-primary transition-colors text-sm"
                />
              </div>
              <div className="lg:col-span-3">
                <button type="submit" className="w-full bg-primary py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-red-700 transition-colors">
                  Add to Content Library
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-[11px] uppercase tracking-widest text-text-dim border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-normal">Show</th>
                <th className="px-6 py-4 font-normal">Type</th>
                <th className="px-6 py-4 font-normal">Year</th>
                <th className="px-6 py-4 font-normal">Rating</th>
                <th className="px-6 py-4 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {dramas.map((drama) => (
                <tr key={drama.id} className="group hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={drama.imageUrl} className="w-10 h-14 object-cover rounded shadow-lg" alt="" referrerPolicy="no-referrer" />
                      <div>
                        <p className="font-semibold text-sm">{drama.title}</p>
                        <p className="text-[10px] text-text-dim">{drama.genres.join(', ')}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs bg-white/5 px-2 py-1 rounded">{drama.type}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-dim">{drama.year}</td>
                  <td className="px-6 py-4 text-sm font-mono text-yellow-500">{drama.rating}</td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => onRemoveShow(drama.id)}
                      className="p-2 text-text-dim hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedShow, setSelectedShow] = useState<Drama | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState('home');
  const [history, setHistory] = useState<string[]>(getLocalHistory());
  const [myList, setMyList] = useState<string[]>(getLocalMyList());
  const [reviews, setReviews] = useState<Review[]>(getLocalReviews());
  const [recs, setRecs] = useState<Drama[]>([]);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [dramas, setDramas] = useState<Drama[]>(DRAMAS); // Use DRAMAS as fallback
  const [usersCount, setUsersCount] = useState(0);

  // Auth & Sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setIsAdmin(u?.email === ADMIN_EMAIL);
      
      if (u) {
        // Sync myList from RTDB
        const userRef = ref(db, `users/${u.uid}`);
        try {
          const snap = await get(userRef);
          if (snap.exists()) {
            const data = snap.val();
            setMyList(data.myList || []);
          } else {
            // Local fallback sync
            await set(userRef, {
              email: u.email,
              myList: myList,
              updatedAt: new Date().toISOString()
            });
          }
        } catch (e: any) {
          if (e.message?.toLowerCase().includes('permission') || e.code === 'PERMISSION_DENIED') {
            console.warn("Database rules still blocking access. Check your Firebase console.");
          } else {
            handleFirebaseError(e, OperationType.GET, `users/${u.uid}`);
          }
        }
      } else {
        setMyList(getLocalMyList()); // Back to local
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync Dramas from RTDB
  useEffect(() => {
    const dramasRef = ref(db, 'dramas');
    const unsubscribe = onValue(dramasRef, (snap) => {
      if (snap.exists()) {
        const data = snap.val();
        const dramaList = Object.entries(data).map(([id, val]: [string, any]) => ({
          ...val,
          id
        }));
        setDramas(dramaList);
      } else if (isAdmin) {
        // Initialize RTDB with static dramas if empty
        DRAMAS.forEach(async (d) => {
          await set(ref(db, `dramas/${d.id}`), d);
        });
      }
    });

    return () => unsubscribe();
  }, [isAdmin]);

  // Sync User Count for Admin
  useEffect(() => {
    if (!isAdmin) return;
    const usersRef = ref(db, 'users');
    const unsubscribe = onValue(usersRef, (snap) => {
      if (snap.exists()) {
        setUsersCount(Object.keys(snap.val()).length);
      }
    });
    return () => unsubscribe();
  }, [isAdmin]);

  // RTDB sync for My List changes
  useEffect(() => {
    if (user && myList.length > 0) {
      const userRef = ref(db, 'users/' + user.uid);
      const updateData = async () => {
        try {
          await update(userRef, {
            myList: myList,
            updatedAt: new Date().toISOString()
          });
        } catch (e) {
          handleFirebaseError(e, OperationType.UPDATE, 'users/' + user.uid);
        }
      };
      updateData();
    }
    if (!user) {
      localStorage.setItem(STORAGE_KEY_MYLIST, JSON.stringify(myList));
    }
  }, [myList, user]);

  useEffect(() => {
    const fetchRecs = async () => {
      setLoadingRecs(true);
      const recommended = await getRecommendations(history);
      setRecs(recommended);
      setLoadingRecs(false);
    };
    fetchRecs();
  }, [history]);

  const handleWatch = (show: Drama) => {
    setSelectedShow(show);
    if (!history.includes(show.id)) {
      const newHistory = [show.id, ...history].slice(0, 10);
      setHistory(newHistory);
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(newHistory));
    }
  };

  const toggleMyList = async (dramaId: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    const list = [...myList];
    const index = list.indexOf(dramaId);
    if (index > -1) {
      list.splice(index, 1);
    } else {
      list.push(dramaId);
    }
    setMyList(list);
  };

  const addReview = (dramaId: string, rating: number, comment: string) => {
    const newReview: Review = {
      id: Math.random().toString(36).substr(2, 9),
      dramaId,
      userName: "Ji-Hoon92",
      rating,
      comment,
      date: new Date().toLocaleDateString()
    };
    const newReviews = [newReview, ...reviews];
    setReviews(newReviews);
    localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(newReviews));
  };

  const filteredDramas = useMemo(() => {
    let base = dramas;
    if (currentPage === 'dramas') base = dramas.filter(d => d.type === 'Drama');
    if (currentPage === 'movies') base = dramas.filter(d => d.type === 'Movie');
    if (currentPage === 'mylist') base = dramas.filter(d => myList.includes(d.id));

    if (!searchQuery) return base;
    return base.filter(d => 
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      d.genres.some(g => g.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [searchQuery, currentPage, history, dramas]);

  const trending = filteredDramas.filter(d => d.status === "Trending");
  const action = filteredDramas.filter(d => d.genres.includes("Action"));
  const acclaimed = filteredDramas.filter(d => d.rating >= 9.2);

  const heroShow = dramas.find(d => d.id === "queen-of-tears") || dramas[0];
  const [heroImgSrc, setHeroImgSrc] = useState(`https://wsrv.nl/?url=${encodeURIComponent(heroShow.bannerUrl)}&w=1920&h=1080&fit=cover`);

  const handleAddShow = async (show: any) => {
    try {
      await set(ref(db, `dramas/${show.id}`), show);
    } catch (e) {
      handleFirebaseError(e, OperationType.WRITE, `dramas/${show.id}`);
    }
  };

  const handleRemoveShow = async (id: string) => {
    try {
      await set(ref(db, `dramas/${id}`), null);
    } catch (e) {
      handleFirebaseError(e, OperationType.DELETE, `dramas/${id}`);
    }
  };

  useEffect(() => {
    setHeroImgSrc(`https://wsrv.nl/?url=${encodeURIComponent(heroShow.bannerUrl)}&w=1920&h=1080&fit=cover`);
  }, [heroShow]);

  return (
    <div className="min-h-screen bg-dark">
      <Navbar 
        user={user}
        onSearch={setSearchQuery} 
        currentPage={currentPage} 
        onPageChange={setCurrentPage} 
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {currentPage === 'admin' && isAdmin ? (
        <AdminDashboard 
          usersCount={usersCount}
          dramas={dramas}
          onAddShow={handleAddShow}
          onRemoveShow={handleRemoveShow}
        />
      ) : (
        <>
          {!searchQuery && currentPage === 'home' && (
        <header className="relative h-[480px] w-full flex items-center px-[60px] overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={heroImgSrc} 
              alt={heroShow.title}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgSrc(`https://picsum.photos/seed/${heroShow.id}-banner/1920/1080`)}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/40 to-transparent" />
          </div>

          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="relative z-10 max-w-[450px]"
          >
            <div className="bg-primary px-2 py-1 rounded-[4px] text-[10px] font-bold uppercase mb-3 inline-block">
              NOW TRENDING
            </div>
            
            <h1 className="text-[48px] font-bold mb-4 leading-[1.1] tracking-tight">
              {heroShow.title}
            </h1>
            
            <div className="flex items-center gap-5 text-[13px] font-semibold mb-[30px]">
              <span className="text-yellow-500">★ {heroShow.rating}</span>
              <span className="text-white/80">{heroShow.year}</span>
              <span className="text-white/80">{heroShow.episodes} Episodes</span>
              <span className="text-white/80 capitalize">{heroShow.genres.join(" / ")}</span>
            </div>

            <p className="text-text-dim text-sm leading-[1.6] mb-6">
              {heroShow.description}
            </p>

            <div className="flex items-center gap-3">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleWatch(heroShow)}
                className="bg-primary hover:bg-red-700 px-7 py-3 rounded-[6px] font-semibold text-sm transition-colors shadow-accent-glow"
              >
                Watch Now
              </motion.button>
              <button 
                onClick={() => toggleMyList(heroShow.id)}
                className={cn(
                  "backdrop-blur-md px-7 py-3 rounded-[6px] font-semibold text-sm transition-colors border",
                  myList.includes(heroShow.id) ? "bg-primary/20 border-primary text-primary" : "bg-white/10 hover:bg-white/20 border-white/10 text-white"
                )}
              >
                {myList.includes(heroShow.id) ? "✓ Added" : "+ Add to List"}
              </button>
            </div>
          </motion.div>

          {/* Floating Review Widget */}
          <div className="hidden lg:block absolute right-10 top-[150px] w-[260px] glass-panel p-5 rounded-f-lg rounded-xl shadow-2xl z-20">
            <h4 className="text-[11px] font-bold uppercase tracking-[1px] text-primary mb-3">Latest Reviews</h4>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-surface-light border border-white/10" />
                  <span className="text-xs font-semibold">Ji-Hoon92</span>
                </div>
                <p className="text-[11px] text-text-dim italic leading-relaxed">
                  "The cinematography is breathtaking. Best series of the year by far!"
                </p>
              </div>
              <div className="space-y-1.5 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary" />
                  <span className="text-xs font-semibold">Min_DramaQueen</span>
                </div>
                <p className="text-[11px] text-text-dim italic leading-relaxed">
                  "Absolutely incredible character arcs. I've rewatched the finale twice!"
                </p>
              </div>
            </div>
          </div>
        </header>
      )}

      {searchQuery && currentPage !== 'home' && (
        <div className="pt-24 px-10 mb-10">
          <h2 className="text-xl font-bold mb-8">Search Results for "{searchQuery}"</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {filteredDramas.map(drama => (
              <ShowCard key={drama.id} drama={drama} onClick={() => handleWatch(drama)} />
            ))}
          </div>
          {filteredDramas.length === 0 && (
            <div className="text-center py-20 bg-surface rounded-xl border border-white/5">
              <Search size={40} className="mx-auto mb-4 text-text-dim opacity-30" />
              <p className="text-lg text-text-dim">No results for this mood.</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 space-y-4">
        {currentPage === 'home' && !searchQuery && (
          <Section title="Trending Now" icon={TrendingUp} shows={trending} onShowClick={handleWatch} />
        )}
        
        {currentPage === 'home' && !searchQuery && (
          <Section 
            title={loadingRecs ? "Loading Picks..." : "Recommended for You"} 
            icon={Zap} 
            shows={recs} 
            onShowClick={handleWatch} 
            viewAll={false}
          />
        )}

        {(currentPage !== 'home' && !searchQuery) && (
          <div className="pt-24 px-10 mb-10">
            <h2 className="text-xl font-bold mb-8 uppercase tracking-widest text-primary">
              {currentPage === 'mylist' ? 'My Saved List' : currentPage === 'dramas' ? 'Korean Dramas' : 'Korean Movies'}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
              {filteredDramas.map(drama => (
                <ShowCard key={drama.id} drama={drama} onClick={() => handleWatch(drama)} />
              ))}
            </div>
            {filteredDramas.length === 0 && (
              <div className="text-center py-20 bg-surface rounded-xl border border-white/5 mx-auto max-w-2xl">
                <p className="text-lg text-text-dim italic">Nothing here yet. Why not explore some trends?</p>
              </div>
            )}
          </div>
        )}

        {currentPage === 'home' && (
          <>
            <Section title="Action Spotlight" icon={Play} shows={action} onShowClick={handleWatch} />
            <Section title="Critically Acclaimed" icon={Award} shows={acclaimed} onShowClick={handleWatch} />
          </>
        )}
      </div>
    </>
  )}

      <footer className="mt-10 border-t border-white/5 px-10 py-16 text-center">
        <span className="text-xl font-extrabold tracking-[2px] text-primary uppercase">Seoul Stream</span>
        <p className="text-text-dim mt-2 max-w-md mx-auto text-sm italic">
          Designed for the ultimate K-drama experience. Premium streaming at its finest.
        </p>
      </footer>

      <AnimatePresence>
        {selectedShow && (
          <DetailView 
            show={selectedShow} 
            reviews={reviews.filter(r => r.dramaId === selectedShow.id)}
            onClose={() => setSelectedShow(null)} 
            onAddReview={addReview}
            isSaved={myList.includes(selectedShow.id)}
            onToggleSave={() => toggleMyList(selectedShow.id)}
          />
        )}
        {isAuthModalOpen && (
          <AuthModal onClose={() => setIsAuthModalOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

const DetailView = ({ 
  show, 
  reviews, 
  onClose, 
  onAddReview,
  isSaved,
  onToggleSave
}: { 
  show: Drama; 
  reviews: Review[]; 
  onClose: () => void; 
  onAddReview: (id: string, r: number, c: string) => void;
  isSaved: boolean;
  onToggleSave: () => void;
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [bannerImg, setBannerImg] = useState(`https://wsrv.nl/?url=${encodeURIComponent(show.bannerUrl)}&w=1280&h=720&fit=cover`);

  useEffect(() => {
    setBannerImg(`https://wsrv.nl/?url=${encodeURIComponent(show.bannerUrl)}&w=1280&h=720&fit=cover`);
  }, [show]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddReview(show.id, rating, comment);
    setComment('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/98 flex items-center justify-center p-4 backdrop-blur-xl"
    >
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-surface w-full max-w-5xl h-full max-h-[90vh] flex flex-col rounded-2xl overflow-hidden border border-white/10 relative"
      >
        <div className="absolute top-6 right-6 z-20 flex gap-2">
          <button 
            onClick={onToggleSave}
            className={cn(
              "p-2 rounded-full transition-colors",
              isSaved ? "bg-primary text-white" : "bg-black/40 hover:bg-black/60 text-white/70"
            )}
          >
            <Heart size={20} className={cn(isSaved && "fill-current")} />
          </button>
          <button 
            onClick={onClose}
            className="p-2 bg-black/40 hover:bg-black/60 rounded-full transition-colors text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar">
          <div className="relative aspect-video w-full bg-black">
            <img 
              src={bannerImg} 
              alt={show.title} 
              referrerPolicy="no-referrer" 
              onError={() => setBannerImg(`https://picsum.photos/seed/${show.id}-banner/1280/720`)}
              className="w-full h-full object-cover opacity-40" 
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-accent-glow">
                <Play size={24} fill="currentColor" className="ml-1" />
              </motion.button>
            </div>
            <div className="absolute bottom-0 left-0 p-10 bg-gradient-to-t from-surface to-transparent w-full">
              <h2 className="text-4xl font-bold mb-2">{show.title}</h2>
              <p className="text-text-dim">{show.originalTitle}</p>
            </div>
          </div>

          <div className="p-10 grid md:grid-cols-[1fr,300px] gap-10">
            <div>
              <div className="flex flex-wrap gap-3 mb-8">
                <div className="flex items-center gap-2 bg-white/5 py-1.5 px-4 rounded-md border border-white/5 text-xs font-semibold">
                  <Star size={14} className="text-yellow-500 fill-yellow-500" /> ★ {show.rating}
                </div>
                {show.genres.map(g => (
                  <span key={g} className="bg-white/5 py-1.5 px-4 rounded-md border border-white/5 text-xs font-semibold uppercase tracking-wider">{g}</span>
                ))}
              </div>

              <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-3">The Story</h3>
              <p className="text-text-dim leading-relaxed mb-10">{show.description}</p>

              <h3 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">Episodes</h3>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
                {[...Array(Math.min(show.episodes || 16, 8))].map((_, i) => (
                  <div key={i} className="bg-surface-light p-3 rounded-lg border border-white/5 hover:border-primary/40 transition-colors cursor-pointer text-xs font-medium">
                    Episode {i + 1}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-primary">Community Reviews</h3>
              
              <form onSubmit={handleSubmitReview} className="p-4 rounded-xl border border-white/10 bg-surface-light/50 space-y-3">
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star 
                      key={s} size={16} 
                      onClick={() => setRating(s)}
                      className={cn("cursor-pointer", rating >= s ? "text-yellow-500 fill-yellow-500" : "text-white/10")} 
                    />
                  ))}
                </div>
                <textarea 
                  className="w-full bg-transparent border border-white/10 rounded-lg p-3 text-xs focus:ring-1 focus:ring-primary outline-none min-h-[80px]"
                  placeholder="Leave a review..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button type="submit" className="w-full bg-primary py-2 rounded-lg text-xs font-bold shadow-accent-glow">Submit Review</button>
              </form>

              <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar pr-1">
                {reviews.map(review => (
                  <div key={review.id} className="p-3 bg-surface-light rounded-lg border border-white/5 space-y-2">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-[11px]">{review.userName}</span>
                      <span className="text-[10px] text-yellow-500">★ {review.rating}</span>
                    </div>
                    <p className="text-[11px] text-text-dim italic leading-relaxed">"{review.comment}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
