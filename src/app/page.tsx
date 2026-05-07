"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, ShieldCheck, ArrowRight, Globe, Zap } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

import { OTPInput } from "@/components/OTPInput";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otp, setOtp] = useState("");
  const [role, setRole] = useState<"citizen" | "authority">("citizen");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  
  const { showToast } = useToast();
  const { login, signup, verifyEmail, resendVerification, user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/home");
    }
  }, [user, isLoading, router]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthenticating(true);
    
    showToast(`${isLogin ? 'Signing in' : 'Creating account'}...`, "info");
    
    if (email && password) {
      try {
        if (isLogin) {
          const userObj = await login(email, password);
          showToast(`Welcome back, ${userObj.name}!`, "success");
          router.push(userObj.role === "authority" ? "/dashboard/admin" : "/dashboard/user");
        } else {
          const { user: userObj, requireEmailVerification } = await signup(email, password, role, name || email.split('@')[0]);
          if (requireEmailVerification) {
            showToast("Verification code sent! Please check your inbox.", "info");
            setIsVerifying(true);
          } else if (userObj) {
            showToast(`Welcome to SmartTransitX!`, "success");
            router.push(role === "authority" ? "/dashboard/admin" : "/dashboard/user");
          }
        }
      } catch (error: any) {
        showToast(error.message || "Authentication failed", "error");
      }
    } else {
      showToast("Please fill in all fields", "error");
    }
    
    setIsAuthenticating(false);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      showToast("Please enter the verification code", "error");
      return;
    }
    setIsAuthenticating(true);
    try {
      const userObj = await verifyEmail(email, otp);
      showToast(`Verification successful! Welcome to SmartTransitX!`, "success");
      router.push(userObj.role === "authority" ? "/dashboard/admin" : "/dashboard/user");
    } catch (error: any) {
      showToast(error.message || "Verification failed. Check your code.", "error");
    }
    setIsAuthenticating(false);
  };

  const handleResend = async () => {
    try {
      await resendVerification(email);
      showToast("Verification code resent successfully.", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to resend code.", "error");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#020617] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6 relative overflow-hidden">

      
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-10 pointer-events-none" />
      </div>

      <div className="max-w-7xl w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Left Side: Branding/Value Prop */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          className="hidden lg:block space-y-12"
        >
          <Link href="/" className="flex items-center gap-3 mb-12 group w-fit">
            <div className="w-12 h-12 rounded-xl neon-gradient flex items-center justify-center group-hover:rotate-12 transition-transform shadow-[0_0_20px_rgba(34,211,238,0.3)]">
              <span className="font-black text-black text-xl">S</span>
            </div>
            <span className="font-black text-3xl tracking-tight">SmartTransitX</span>
          </Link>
          
          <div className="space-y-6">
            <h1 className="text-6xl md:text-7xl font-black leading-[0.9] tracking-tighter italic">
              Join the <br /><span className="neon-text">Future</span> of Urban <br />Mobility.
            </h1>
            <p className="text-xl text-slate-400 max-w-md font-medium leading-relaxed">
              Whether you're a citizen reporting issues or an authority managing the city, SmartTransitX provides the tools you need.
            </p>
          </div>
          
          <div className="space-y-6 pt-12 border-t border-white/5 max-w-sm">
            {[
              "Real-time pothole detection",
              "AI-powered traffic analysis",
              "Instant authority alerts",
              "Smart navigation rerouting"
            ].map((text, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 + 0.5 }}
                className="flex items-center gap-4 text-slate-300 font-bold"
              >
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                </div>
                <span className="text-sm tracking-wide">{text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Side: Auth Form */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-10 md:p-16 rounded-[3rem] border-white/10 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] max-w-lg mx-auto w-full relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-16 opacity-5 pointer-events-none">
             <Zap size={200} className="text-cyan-400" />
          </div>

          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-3 italic tracking-tight">{isVerifying ? "Verify Email" : (isLogin ? "Welcome Back" : "Create Account")}</h2>
            <p className="text-slate-400 font-medium">{isVerifying ? "Enter the verification code sent to your email" : "Access the Smart City Intelligence Network"}</p>
          </div>

          {isVerifying ? (
            <form className="space-y-8" onSubmit={handleVerify}>
              <div className="py-2">
                <OTPInput 
                  length={6} 
                  onComplete={(code) => setOtp(code)}
                  disabled={isAuthenticating}
                />
              </div>

              <button 
                type="submit"
                disabled={isAuthenticating}
                className="w-full ripple neon-gradient py-5 rounded-[1.5rem] font-black text-black text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(34,211,238,0.3)] mt-10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAuthenticating ? (
                  <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    VERIFY ACCOUNT
                    <ArrowRight className="w-6 h-6" />
                  </>
                )}
              </button>
              
              <div className="mt-8 text-center">
                <p className="text-slate-500 font-bold text-sm">
                  Didn't receive the code?{" "}
                  <button 
                    type="button"
                    onClick={handleResend}
                    className="text-cyan-400 hover:underline ml-1 font-black"
                  >
                    Resend Code
                  </button>
                </p>
                <p className="mt-4">
                  <button 
                    type="button"
                    onClick={() => setIsVerifying(false)}
                    className="text-slate-500 hover:text-slate-300 text-xs font-semibold"
                  >
                    Back to login
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <>
              {/* Role Selection */}
              <div className="flex p-1.5 bg-white/5 rounded-2xl mb-10 border border-white/5">
                <button 
                  type="button"
                  onClick={() => setRole("citizen")}
                  className={cn(
                    "flex-1 py-3.5 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all",
                    role === "citizen" ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  Citizen
                </button>
                <button 
                  type="button"
                  onClick={() => setRole("authority")}
                  className={cn(
                    "flex-1 py-3.5 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all",
                    role === "authority" ? "bg-white/10 text-white shadow-xl" : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  Authority
                </button>
              </div>

              <form className="space-y-6" onSubmit={handleAuth}>
                <AnimatePresence mode="wait">
                  {!isLogin && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="relative group overflow-hidden"
                    >
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                      <input 
                        type="text" 
                        placeholder="Full Name" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required={!isLogin}
                        className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] py-5 pl-14 pr-6 focus:border-cyan-500/50 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  <input 
                    type="email" 
                    placeholder="Email Address" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] py-5 pl-14 pr-6 focus:border-cyan-500/50 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium"
                  />
                </div>

                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  <input 
                    type="password" 
                    placeholder="Password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] py-5 pl-14 pr-6 focus:border-cyan-500/50 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium"
                  />
                </div>

                <button 
                  disabled={isAuthenticating}
                  className="w-full ripple neon-gradient py-5 rounded-[1.5rem] font-black text-black text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_30px_rgba(34,211,238,0.3)] mt-10 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAuthenticating ? (
                    <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      {isLogin ? "SIGN IN" : "ESTABLISH ACCOUNT"}
                      <ArrowRight className="w-6 h-6" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-12 flex items-center gap-6 text-slate-500">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-[10px] uppercase font-black tracking-[0.4em] whitespace-nowrap">External Auth</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <div className="mt-10 grid grid-cols-2 gap-6">
                <button className="glass py-4 rounded-2xl border-white/10 hover:bg-white/10 transition-all flex items-center justify-center gap-3 font-bold text-sm active:scale-95">
                  <Globe className="w-5 h-5" /> GitHub
                </button>
                <button className="glass py-4 rounded-2xl border-white/10 hover:bg-white/10 transition-all flex items-center justify-center gap-3 font-bold text-sm active:scale-95">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-1.6 3.94-4.84 3.94-2.8 0-5.08-2.32-5.08-5.2s2.28-5.2 5.08-5.2c1.6 0 2.68.68 3.28 1.28l2.6-2.6C19.76 4.8 17.36 4 15 4c-4.44 0-8 3.56-8 8s3.56 8 8 8c4.6 0 7.68-3.24 7.68-7.84 0-.52-.08-1.08-.16-1.52h-7.04z"/>
                  </svg>
                  Google
                </button>
              </div>

              <p className="mt-12 text-center text-slate-500 font-bold text-sm">
                {isLogin ? "New to the grid?" : "Already verified?"}{" "}
                <button 
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-cyan-400 hover:underline ml-1 font-black"
                >
                  {isLogin ? "Join now" : "Sign in"}
                </button>
              </p>
            </>
          )}
        </motion.div>
      </div>
    </main>
  );
}
