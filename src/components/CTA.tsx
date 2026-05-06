"use client";
import { motion } from "framer-motion";
import { ArrowRight, Mail, Globe, Shield } from "lucide-react";
import Link from "next/link";

export default function CTA() {
  return (
    <section id="analytics" className="py-32 px-6 relative overflow-hidden bg-[#020617]">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-600/10 blur-[150px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass rounded-[4rem] p-12 md:p-24 border-white/10 relative overflow-hidden text-center"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2" />

          <div className="relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-3 px-6 py-2 glass rounded-full border-white/10 mb-12 shadow-2xl"
            >
              <Shield size={16} className="text-cyan-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">Ready for Global Deployment</span>
            </motion.div>

            <h2 className="text-5xl md:text-8xl font-black mb-10 tracking-tighter leading-tight italic">
              Scale Your City's <br />
              <span className="neon-text">Intelligence.</span>
            </h2>
            
            <p className="text-slate-400 text-xl md:text-2xl max-w-3xl mx-auto font-medium mb-16 leading-relaxed">
              Join dozens of cities already using SmartTransitX to create safer, 
              more efficient urban environments.
            </p>

            <div className="flex flex-col md:flex-row items-center justify-center gap-8">
              <Link href="/dashboard" className="ripple neon-gradient px-12 py-6 rounded-3xl text-black font-black text-xl shadow-[0_0_50px_rgba(34,211,238,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-4">
                JOIN THE NETWORK <ArrowRight size={24} />
              </Link>
              
              <button className="flex items-center gap-4 text-slate-400 font-bold hover:text-white transition-all group p-4 rounded-2xl glass border-white/10 hover:bg-white/5">
                <Mail size={24} className="group-hover:rotate-12 transition-transform" />
                PARTNER WITH US
              </button>
            </div>
            
            <div className="mt-20 grid grid-cols-2 md:grid-cols-3 gap-8 pt-16 border-t border-white/5 opacity-50">
              <div className="flex items-center justify-center gap-3">
                <Globe size={20} className="text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-widest">Global Standards</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Shield size={20} className="text-blue-400" />
                <span className="text-xs font-bold uppercase tracking-widest">SLA Guaranteed</span>
              </div>
              <div className="hidden md:flex items-center justify-center gap-3">
                <Mail size={20} className="text-purple-400" />
                <span className="text-xs font-bold uppercase tracking-widest">24/7 Intel</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
