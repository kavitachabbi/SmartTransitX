"use client";
import { motion } from "framer-motion";
import { Sparkles, Zap, ShieldCheck, Target, ArrowRight } from "lucide-react";

const solutions = [
  {
    title: "Instant Detection",
    desc: "AI identifies hazards the moment they appear.",
    icon: <Sparkles className="text-cyan-400" />
  },
  {
    title: "Direct Pipeline",
    desc: "Seamless data transfer to municipal repair teams.",
    icon: <Zap className="text-blue-400" />
  },
  {
    title: "Public Safety",
    desc: "Proactive routing saves vehicles and lives.",
    icon: <ShieldCheck className="text-purple-400" />
  }
];

export default function Solution() {
  return (
    <section className="py-32 px-6 bg-[#020617] relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-full h-1/2 bg-cyan-600/[0.03] blur-[120px] rounded-full translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="order-2 lg:order-1 relative"
          >
            <div className="aspect-square glass rounded-[3rem] p-4 border-white/5 relative overflow-hidden group">
              <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors" />
              
              {/* Simulated UI Overlay */}
              <div className="h-full rounded-[2.5rem] bg-[#01040a] border border-white/10 p-8 flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg neon-gradient" />
                    <div className="w-24 h-2 bg-white/10 rounded-full" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/5" />
                </div>
                
                <div className="flex-1 rounded-3xl border border-white/5 bg-white/5 mb-8 relative overflow-hidden">
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border-4 border-cyan-500/50 rounded-2xl animate-pulse" />
                   <div className="absolute top-0 right-0 p-4">
                     <div className="px-3 py-1 bg-cyan-500 text-[10px] font-black text-black rounded-lg">LIVE_ANALYSIS</div>
                   </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-16 rounded-2xl bg-white/5 border border-white/5 p-4">
                    <div className="w-12 h-1.5 bg-cyan-500/50 rounded-full mb-2" />
                    <div className="w-full h-1.5 bg-white/5 rounded-full" />
                  </div>
                  <div className="h-16 rounded-2xl bg-white/5 border border-white/5 p-4">
                    <div className="w-12 h-1.5 bg-purple-500/50 rounded-full mb-2" />
                    <div className="w-full h-1.5 bg-white/5 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Floating Badges */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute top-12 -right-6 glass px-6 py-3 rounded-2xl border-white/20 shadow-2xl backdrop-blur-3xl"
              >
                <p className="text-xs font-black text-cyan-400 tracking-widest">98.2% ACCURACY</p>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-1 lg:order-2"
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                <Target size={24} className="text-cyan-500" />
              </div>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-cyan-500">The Neural Advantage</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-tight">
              A <span className="neon-text">Proactive</span> Future for our Roads.
            </h2>
            <p className="text-slate-400 text-xl font-medium mb-12 leading-relaxed">
              SmartTransitX uses neural networks to convert visual data into actionable intelligence, 
              connecting citizens directly with city infrastructure.
            </p>
            
            <div className="grid sm:grid-cols-1 gap-6">
              {solutions.map((sol, idx) => (
                <div key={idx} className="flex gap-6 p-6 glass rounded-3xl border-white/5 hover:border-cyan-500/20 transition-all group">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                    {sol.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-2">{sol.title}</h4>
                    <p className="text-slate-500 text-sm font-medium">{sol.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <button className="mt-12 flex items-center gap-4 text-cyan-400 font-black tracking-widest uppercase text-sm group">
              Deep dive into AI tech <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
