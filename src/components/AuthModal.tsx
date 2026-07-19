import React, { useState } from "react";
import { motion } from "motion/react";
import { X, Mail, Lock, AlertCircle, Loader2, CheckCircle } from "lucide-react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { auth } from "../lib/firebase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [displayName, setDisplayName] = useState<string>("");
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // Setup default prompt to select account
      provider.setCustomParameters({
        prompt: "select_account"
      });
      await signInWithPopup(auth, provider);
      setSuccess("Successfully connected! Your IELTS mock exams and progress are now synced.");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error("Google Auth error:", err);
      let errMsg = "Failed to sign in with Google.";
      if (err.message) {
        errMsg = err.message;
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (!email.trim() || !password.trim()) {
      setError("Please fill out all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        // Register user
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName.trim()) {
          await updateProfile(userCredential.user, {
            displayName: displayName.trim()
          });
        }
        setSuccess("Account registered successfully! Your study profile is now cloud-synced.");
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        // Sign in user
        await signInWithEmailAndPassword(auth, email, password);
        setSuccess("Signed in successfully! Welcome back to your exam prep.");
        setTimeout(() => {
          onClose();
        }, 1500);
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let errMsg = "An unexpected error occurred. Please try again.";
      if (err.code === "auth/operation-not-allowed") {
        errMsg = "Email/Password registration is not enabled on this starter subscription. Please use the 'Continue with Google' button above for instant zero-configuration login!";
      } else if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already registered. Please sign in instead or use Google Login.";
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        errMsg = "Invalid email or password. Please try again.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "The email address is badly formatted.";
      } else if (err.message) {
        errMsg = err.message;
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-[360px] sm:max-w-md bg-[#0d0d0d] border border-zinc-850 rounded-2xl sm:rounded-3xl p-5 sm:p-7 md:p-8 overflow-hidden shadow-2xl text-left my-auto"
        id="auth-modal-container"
      >
        {/* Glow effect */}
        <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5 sm:mb-6">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight" id="auth-modal-title">
              {isSignUp ? "Create Study Account" : "Access Prep Cloud"}
            </h2>
            <p className="text-[10px] sm:text-xs text-zinc-400 mt-0.5 sm:mt-1">
              {isSignUp 
                ? "Unlock persistent online progress tracking" 
                : "Sync mock exams and daily study goals"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-xl transition cursor-pointer"
            id="auth-modal-close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Success/Error Alerts */}
        {error && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl sm:rounded-2xl flex gap-2 sm:gap-2.5 items-start text-[11px] sm:text-xs">
            <AlertCircle className="h-4 sm:h-4.5 w-4 sm:w-4.5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl sm:rounded-2xl flex gap-2 sm:gap-2.5 items-start text-[11px] sm:text-xs">
            <CheckCircle className="h-4 sm:h-4.5 w-4 sm:w-4.5 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{success}</p>
          </div>
        )}

        {/* Google Sign-In (Highly Recommended & Auto-configured) */}
        <div className="mb-5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-zinc-100 text-zinc-900 font-bold py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-2xl text-xs sm:text-sm cursor-pointer transition disabled:opacity-50 border border-zinc-200 shadow-md"
            id="auth-google-btn"
          >
            <svg className="h-4 sm:h-5 w-4 sm:w-5" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M5.266 9.765A7.077 7.077 0 0112 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.742 1.058 14.974 0 12 0 7.354 0 3.307 2.67 1.3 6.577l3.966 3.188z"
              />
              <path
                fill="#4285F4"
                d="M23.49 12.275c0-.825-.074-1.62-.21-2.386H12v4.512h6.44c-.277 1.464-1.1 2.704-2.34 3.535l3.645 2.827c2.13-1.964 3.36-4.855 3.36-8.488z"
              />
              <path
                fill="#FBBC05"
                d="M5.266 14.235L1.3 17.423C3.307 21.33 7.354 24 12 24c2.974 0 5.743-1.058 7.91-2.909l-3.645-2.827c-1.144.767-2.61 1.227-4.265 1.227-3.955 0-7.3-2.67-8.49-6.577z"
              />
              <path
                fill="#34A853"
                d="M5.266 9.765c-.29-.864-.455-1.786-.455-2.765s.165-1.9.455-2.765L1.3 1.053C.47 2.716 0 4.567 0 7s.47 4.284 1.3 5.947l3.966-3.182z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex py-4 items-center">
            <div className="flex-grow border-t border-zinc-850"></div>
            <span className="flex-shrink mx-4 text-zinc-500 text-[10px] sm:text-xs uppercase tracking-wider font-semibold">Or email login</span>
            <div className="flex-grow border-t border-zinc-850"></div>
          </div>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
          {isSignUp && (
            <div className="space-y-1 sm:space-y-1.5">
              <label className="text-[10px] sm:text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Your Name</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  disabled={loading}
                  className="w-full bg-zinc-950/80 text-white text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 sm:py-3 pl-10 sm:pl-12 border border-zinc-900 rounded-xl sm:rounded-2xl focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition disabled:opacity-50"
                  id="auth-input-name"
                />
                <span className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 text-zinc-500 flex items-center">
                  <svg className="h-3.5 sm:h-4 w-3.5 sm:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
              </div>
            </div>
          )}

          <div className="space-y-1 sm:space-y-1.5">
            <label className="text-[10px] sm:text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
                className="w-full bg-zinc-950/80 text-white text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 sm:py-3 pl-10 sm:pl-12 border border-zinc-900 rounded-xl sm:rounded-2xl focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition disabled:opacity-50"
                id="auth-input-email"
              />
              <Mail className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 h-3.5 sm:h-4 w-3.5 sm:w-4 text-zinc-500" />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-1.5">
            <label className="text-[10px] sm:text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
                className="w-full bg-zinc-950/80 text-white text-xs sm:text-sm px-3.5 sm:px-4 py-2.5 sm:py-3 pl-10 sm:pl-12 border border-zinc-900 rounded-xl sm:rounded-2xl focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/25 transition disabled:opacity-50"
                id="auth-input-password"
              />
              <Lock className="absolute left-3.5 sm:left-4 top-1/2 -translate-y-1/2 h-3.5 sm:h-4 w-3.5 sm:w-4 text-zinc-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 font-bold py-3 sm:py-3.5 px-4 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs uppercase tracking-wider transition duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-5 sm:mt-6"
            id="auth-submit-btn"
          >
            {loading ? (
              <Loader2 className="h-3.5 sm:h-4 w-3.5 sm:w-4 animate-spin" />
            ) : (
              <CheckCircle className="h-3.5 sm:h-4 w-3.5 sm:w-4" />
            )}
            <span>
              {loading ? "Processing..." : isSignUp ? "Sign Up & Sync Profile" : "Sign In to Prep Cloud"}
            </span>
          </button>
        </form>

        {/* Toggle */}
        <div className="mt-5 sm:mt-6 text-center text-[11px] sm:text-xs">
          <span className="text-zinc-500">
            {isSignUp ? "Already have an account?" : "New to IELTS Prep Coach?"}
          </span>{" "}
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
              setSuccess("");
            }}
            disabled={loading}
            className="text-indigo-400 hover:text-indigo-300 font-bold ml-1 hover:underline cursor-pointer transition"
            id="auth-toggle-mode-btn"
          >
            {isSignUp ? "Sign In instead" : "Create an account"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
