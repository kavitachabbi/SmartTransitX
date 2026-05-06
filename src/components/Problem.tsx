"use client";
import { motion } from "framer-motion";
import { AlertCircle, TrendingDown, Clock, ShieldAlert, ArrowDown } from "lucide-react";

const painPoints = [
  {
    title: "Delayed Repairs",
    desc: "Infrastructure issues often take weeks or months to be identified and fixed.",
    icon: <Clock className="text-red-400" />
  },
  {
    title: "Safety Hazards",
    desc: "Undetected potholes cause thousands of accidents and vehicle damages daily.",
    icon: <ShieldAlert className="text-orange-400" />
  },
  {
    title: "Economic Loss",
    desc: "Poor road conditions lead to billions in lost productivity and repair costs.",
    icon: <TrendingDown className="text-red-400" />
  }
];

export default function Problem() {
  return (
    <section className="py-32 px-6 bg-[#020617] relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-red-600/[0.03] blur-[120px] rounded-full -translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                <AlertCircle size={24} className="text-red-500" />
              </div>
              <span className="text-xs font-black uppercase tracking-[0.3em] text-red-500">The Infrastructure Crisis</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-tight">
              Road hazards are <span className="text-red-500">Invisible</span> until they hit.
            </h2>
            <p className="text-slate-400 text-xl font-medium mb-12 leading-relaxed">
              Traditional road maintenance relies on manual inspections and slow reporting cycles. 
              This reactive approach costs lives and billions in taxpayer money.
            </p>
            
            <div className="space-y-6">
              {painPoints.map((point, idx) => (
                <div key={idx} className="flex gap-6 p-6 glass rounded-3xl border-white/5 hover:border-red-500/20 transition-all">
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center shrink-0">
                    {point.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-2">{point.title}</h4>
                    <p className="text-slate-500 text-sm font-medium">{point.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-square glass rounded-[3rem] p-12 border-white/5 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 bg-red-500/5 animate-pulse" />
              <div className="text-center relative z-10">
                <div className="text-8xl md:text-[12rem] font-black text-red-500/10 mb-4 select-none">$12B</div>
                <p className="text-xl font-bold text-slate-300">Annual cost of road damage in NYC alone</p>
              </div>
              
              {/* Decorative Lines */}
              <div className="absolute top-0 right-0 w-32 h-32 border-t-2 border-r-2 border-red-500/20 rounded-tr-[3rem]" />
              <div className="absolute bottom-0 left-0 w-32 h-32 border-b-2 border-l-2 border-red-500/20 rounded-bl-[3rem]" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
