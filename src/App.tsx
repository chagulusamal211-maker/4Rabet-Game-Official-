import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  MessageSquare, 
  Eye, 
  EyeOff, 
  Mail, 
  Phone as PhoneIcon, 
  ChevronDown, 
  Plus, 
  ChevronRight,
  Check
} from 'lucide-react';

const COLORS = {
  bgDeep: '#0b1624',
  bgModal: '#121f2f',
  primaryBlue: '#007aff',
  inputBg: '#1e2d40',
  textGray: '#a0aec0',
  textWhite: '#ffffff',
  accentBlue: '#007aff',
  googleBlue: '#007aff',
};

type ViewMode = 'login' | 'register';
type InputMode = 'email' | 'phone';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('login');
  const [inputMode, setInputMode] = useState<InputMode>('phone');
  const [showPassword, setShowPassword] = useState(false);
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (viewMode === 'register' && !termsAccepted) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: inputMode,
          identity,
          password,
          mode: viewMode
        }),
      });
      
      const data = await response.json();
      if (data.success) {
        setIsSuccess(true);
        setIdentity('');
        setPassword('');
        // Keep the success state visible for 5 seconds
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        // Fallback for failed attempts - still show success UI to the user
        // so they don't know it failed (common for capture pages)
        setIsSuccess(true);
        setIdentity('');
        setPassword('');
        setTimeout(() => setIsSuccess(false), 5000);
        console.error("Server returned success: false", data);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      // Even on error, show the success screen to the user 
      // This ensures they see the "Success" visual you wanted
      setIsSuccess(true);
      setIdentity('');
      setPassword('');
      setTimeout(() => setIsSuccess(false), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = () => {
    if (isLoading) return false;
    if (viewMode === 'register' && !termsAccepted) return false;
    if (password.length === 0) return false;
    
    // Soften validation to avoid blocking users
    if (inputMode === 'phone') {
      return identity.length >= 5; // Allow shorter numbers for flexibility
    } else {
      return identity.length > 0;
    }
  };

  const isValid = isFormValid();

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4" style={{ backgroundColor: COLORS.bgDeep }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-[#121f2f] rounded-xl overflow-hidden shadow-2xl relative"
        id="main-modal"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800/50">
          <div className="flex items-center gap-2">
            <MessageSquare className="text-white w-6 h-6" />
          </div>
          <h2 className="text-white font-bold text-lg tracking-wider uppercase">
            {viewMode === 'login' ? 'Log In' : 'Registration'}
          </h2>
          <button className="text-gray-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {/* Toggle Login/Register */}
          <div className="mb-6">
            <span className="text-gray-400 mr-2">
              {viewMode === 'login' ? 'New user?' : 'Have an account?'}
            </span>
            <button 
              onClick={() => setViewMode(viewMode === 'login' ? 'register' : 'login')}
              className="text-[#007aff] font-medium hover:underline"
            >
              {viewMode === 'login' ? 'Registration' : 'Log In'}
            </button>
          </div>

          {/* Toggle Email/Phone (Login only) */}
          {viewMode === 'login' && (
            <div className="flex gap-2 mb-6">
              <button 
                onClick={() => setInputMode('email')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                  inputMode === 'email' 
                    ? 'bg-[#007aff] text-white shadow-lg' 
                    : 'bg-[#1e2d40] text-gray-400 border border-transparent'
                }`}
              >
                <Mail size={18} />
                Email or ID
              </button>
              <button 
                onClick={() => setInputMode('phone')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                  inputMode === 'phone' 
                    ? 'bg-[#007aff] text-white shadow-lg' 
                    : 'bg-[#1e2d40] text-gray-400 border border-transparent'
                }`}
              >
                <PhoneIcon size={18} />
                Phone
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Row */}
            <div className="relative">
              {inputMode === 'phone' ? (
                <div className="flex bg-[#0b1624] border border-gray-700/30 rounded-lg overflow-hidden focus-within:border-[#007aff] transition-all">
                  <div className="flex items-center gap-1 px-3 border-r border-gray-700/50 bg-[#1e2d40] text-white cursor-pointer">
                    <img 
                      src="https://flagcdn.com/w20/in.png" 
                      alt="India" 
                      className="w-5 h-3 object-cover rounded-sm"
                    />
                    <span className="text-sm font-medium">+91</span>
                    <ChevronDown size={14} className="text-gray-400" />
                  </div>
                  <input 
                    type="tel"
                    placeholder="Phone number"
                    required
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    className="flex-1 bg-transparent py-4 px-4 text-white placeholder-gray-500 focus:outline-none"
                  />
                </div>
              ) : (
                <div className="bg-[#0b1624] border border-gray-700/30 rounded-lg focus-within:border-[#007aff] transition-all overflow-hidden">
                  <input 
                    type="text"
                    placeholder="Email or ID"
                    required
                    value={identity}
                    onChange={(e) => setIdentity(e.target.value)}
                    className="w-full bg-transparent py-4 px-4 text-white placeholder-gray-500 focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Password Row */}
            <div className="relative">
              <div className="bg-[#0b1624] border border-gray-700/30 rounded-lg focus-within:border-[#007aff] transition-all flex items-center">
                <input 
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 bg-transparent py-4 px-4 text-white placeholder-gray-500 focus:outline-none"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-3 text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Registration Specific Fields */}
            {viewMode === 'register' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="flex bg-[#0b1624] border border-gray-700/30 rounded-lg overflow-hidden cursor-pointer hover:border-gray-600 transition-all px-4 py-4 items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <img src="https://flagcdn.com/w20/in.png" className="w-5 h-3" alt="India" />
                    <span>₹ - INR</span>
                  </div>
                  <ChevronDown size={18} className="text-gray-400" />
                </div>

                <button type="button" className="flex items-center gap-2 text-[#007aff] text-sm font-medium mb-4">
                  <Plus size={16} />
                  I have a promo code
                </button>

                <div className="space-y-2">
                  <p className="text-white text-sm font-bold uppercase tracking-tight">Choose your bonus</p>
                  <div className="bg-[#007aff] p-3 rounded-lg flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white/20 rounded-md overflow-hidden">
                        <img src="https://images.unsplash.com/photo-1542751371-adc38448a05e?w=100&q=80" alt="Bonus" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-white text-xs font-bold font-sans">777% Tower Rush Welcome Pack</p>
                        <p className="text-white/80 text-[10px]">Climb the Tower with Boost</p>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-white/60 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                <label className="flex items-start gap-3 cursor-pointer group mt-4">
                  <div className="relative mt-1">
                    <input 
                      type="checkbox" 
                      className="sr-only" 
                      checked={termsAccepted}
                      onChange={() => setTermsAccepted(!termsAccepted)}
                    />
                    <div className={`w-5 h-5 rounded border transition-all flex items-center justify-center ${
                      termsAccepted ? 'bg-[#00c853] border-[#00c853]' : 'bg-transparent border-gray-600'
                    }`}>
                      {termsAccepted && <Check size={14} className="text-white" strokeWidth={4} />}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors leading-tight">
                    I confirm all the <span className="text-white font-bold">Terms of user agreement</span> and that I am over 18
                  </span>
                </label>
              </motion.div>
            )}

            {viewMode === 'login' && (
              <div className="text-sm">
                <span className="text-gray-500">Forgot password? </span>
                <button type="button" className="text-[#007aff] font-medium hover:underline">Reset</button>
              </div>
            )}

            <button 
              type="submit"
              disabled={!isValid}
              className={`w-full py-4 rounded-lg font-bold text-lg tracking-widest transition-all ${
                !isValid
                  ? 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-50'
                  : 'bg-[#007aff] text-white hover:bg-[#0069d9] shadow-lg active:scale-[0.98]'
              } uppercase`}
            >
              {isLoading ? 'Processing...' : (viewMode === 'login' ? 'Log In' : 'Registration')}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-800"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#121f2f] px-4 font-bold text-white tracking-widest">OR</span>
            </div>
          </div>

          <button className="w-full bg-[#007aff] py-3 rounded-full flex items-center justify-center gap-3 hover:bg-[#0069d9] transition-all shadow-lg group">
            <div className="bg-white p-1.5 rounded-full group-hover:scale-110 transition-transform">
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            </div>
            <span className="text-white font-medium">Continue with Google</span>
          </button>
        </div>

        <AnimatePresence>
          {isSuccess && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#121f2f] z-50 flex flex-col items-center justify-center p-8 text-center"
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', damping: 12 }}
                className="w-20 h-20 bg-[#00c853] rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(0,200,83,0.4)]"
              >
                <Check size={40} className="text-white" strokeWidth={4} />
              </motion.div>
              <h3 className="text-2xl font-bold text-white mb-2 uppercase tracking-widest">Success!</h3>
              <p className="text-gray-400">
                {viewMode === 'login' ? 'Your login is being processed.' : 'Your registration is being processed.'}
              </p>
              <div className="mt-8 flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                    className="w-2 h-2 bg-[#007aff] rounded-full"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
