"use client";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { ArrowRight, Play, ChevronDown, ShieldCheck, Zap, X, Volume2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

export default function Hero({ onExplore }: { onExplore: () => void }) {
  const containerRef = useRef(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showDemo, setShowDemo] = useState(false);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const title = "SmartTransitX".split("");

  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-[#020617]">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150 pointer-events-none" />
      </div>

      <motion.div style={{ y, opacity }} className="max-w-7xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-3 px-6 py-2.5 glass rounded-full border-white/10 mb-10 shadow-2xl"
        >
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-6 h-6 rounded-full border-2 border-[#020617] bg-slate-800" />
            ))}
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400">Trusted by 40+ Municipalities</span>
          <ArrowRight size={14} className="text-slate-500" />
        </motion.div>

        <h1 className="text-6xl md:text-8xl lg:text-[10rem] font-black tracking-tighter leading-[0.85] mb-12 flex justify-center flex-wrap italic">
          {title.map((letter, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 50, rotateX: -90 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                duration: 0.8,
                delay: i * 0.05,
                ease: [0.215, 0.61, 0.355, 1]
              }}
              whileHover={{ 
                scale: 1.1, 
                rotateZ: 5,
                textShadow: "0 0 30px rgba(34,211,238,0.8)" 
              }}
              className="inline-block neon-text cursor-default select-none"
            >
              {letter}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-slate-400 text-xl md:text-3xl max-w-4xl mx-auto font-medium leading-tight mb-16 tracking-tight"
        >
          Advancing urban mobility through <span className="text-white">Neural Vision</span> and <span className="text-white">AI-Driven Insights</span>.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-8"
        >
          <button 
            onClick={() => setShowDemo(true)}
            className="ripple neon-gradient px-12 py-6 rounded-3xl text-black font-black text-xl shadow-[0_0_50px_rgba(34,211,238,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-4 cursor-pointer"
          >
            EXPLORE DEMO <ArrowRight size={24} />
          </button>
          
          <button 
            onClick={onExplore}
            className="flex items-center gap-4 text-slate-400 font-bold hover:text-white transition-all group"
          >
            <div className="w-16 h-16 rounded-full glass border-white/10 flex items-center justify-center group-hover:bg-white/5 transition-all relative">
              <div className="absolute inset-0 rounded-full border border-orange-500/20 animate-ping" />
              <Zap size={24} className="text-orange-400 fill-orange-400/20" />
            </div>
            START EXPLORE
          </button>
        </motion.div>

        {/* Feature Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-32 grid grid-cols-2 md:grid-cols-4 gap-12 max-w-4xl mx-auto pt-20 border-t border-white/5"
        >
          <div className="flex flex-col items-center gap-3">
            <ShieldCheck className="text-cyan-400" size={32} />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Secure Protocol</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Zap className="text-blue-400" size={32} />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Zero Latency</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-lg border-2 border-purple-400 flex items-center justify-center text-[10px] font-black text-purple-400 italic">AI</div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Neural Sync</span>
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-lg border-2 border-slate-400 flex items-center justify-center text-[10px] font-black text-slate-400">4K</div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Vision Ready</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-slate-600 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] font-black uppercase tracking-widest">Deploy</span>
        <ChevronDown size={20} />
      </motion.div>

      {/* Video Demo Modal */}
      <AnimatePresence>
        {showDemo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12"
          >
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDemo(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-2xl" 
            />
            
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-6xl aspect-video glass rounded-[2.5rem] overflow-hidden border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] group"
            >
              <div className="absolute top-0 left-0 right-0 p-8 flex items-center justify-between z-20 bg-gradient-to-b from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl neon-gradient flex items-center justify-center">
                    <span className="font-black text-black text-sm">S</span>
                  </div>
                  <div>
                    <h3 className="font-black italic text-lg leading-none mb-1">PLATFORM_DEMO_v4.0</h3>
                    <p className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest leading-none">Neural Vision Feed [ACTIVE]</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowDemo(false)}
                  className="w-12 h-12 rounded-full glass border-white/10 flex items-center justify-center hover:bg-white/10 transition-all active:scale-90"
                >
                  <X size={24} />
                </button>
              </div>

              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                src="/videos/demo.mp4"
                controls
                autoPlay
                onLoadedData={() => {
                  if (videoRef.current) {
                    videoRef.current.play().catch(e => console.log("Autoplay failed", e));
                  }
                }}
              />

              {/* Decorative elements */}
              <div className="absolute bottom-0 left-0 right-0 p-8 flex items-center justify-between pointer-events-none z-10">
                <div className="flex gap-8">
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em]">Status</span>
                    <span className="text-[10px] font-black text-green-500 uppercase flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Stream Sync
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em]">Quality</span>
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">4K Lossless</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Volume2 size={12} className="text-cyan-400" />
                  <div className="w-24 h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="w-2/3 h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
