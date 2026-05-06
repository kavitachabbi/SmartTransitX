"use client";
import { motion } from "framer-motion";
import { 
  Zap, 
  Shield, 
  BarChart3, 
  Smartphone, 
  Globe2, 
  Cpu, 
  Search, 
  BellRing,
  ArrowUpRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Skeleton } from "./ui/Skeleton";

const features = [
  {
    title: "Real-time Vision AI",
    desc: "Instantly detect potholes and road damage using advanced computer vision models.",
    icon: <Cpu className="text-cyan-400" />,
    color: "cyan"
  },
  {
    title: "Authority Sync",
    desc: "Automated report forwarding to municipal authorities for rapid infrastructure resolution.",
    icon: <Globe2 className="text-blue-400" />,
    color: "blue"
  },
  {
    title: "Traffic Intel",
    desc: "Dynamic density monitoring and smart rerouting to avoid congestion and road hazards.",
    icon: <BarChart3 className="text-purple-400" />,
    color: "purple"
  },
  {
    title: "Community Alerts",
    desc: "Stay informed with localized push notifications about dangerous road conditions.",
    icon: <BellRing className="text-orange-400" />,
    color: "orange"
  }
];

export default function Features() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="py-32 px-6 relative overflow-hidden bg-[#020617]">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full border-white/5 mb-8"
          >
            <Zap size={14} className="text-cyan-400 fill-cyan-400/20" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">Next-Gen Infrastructure</span>
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-7xl font-bold mb-8 tracking-tight"
          >
            Engineering <span className="neon-text">Smarter</span> Cities
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-xl max-w-3xl mx-auto font-medium leading-relaxed"
          >
            SmartTransitX combines neural vision, localized datasets, and authority-level 
            integration to ensure the highest standard of urban road safety.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              className="glass-card p-10 rounded-[3rem] group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-10 transition-opacity">
                <ArrowUpRight size={100} />
              </div>
              
              {isLoading ? (
                <div className="space-y-6">
                  <Skeleton className="w-16 h-16 rounded-2xl" />
                  <Skeleton className="w-3/4 h-8" />
                  <div className="space-y-2">
                    <Skeleton className="w-full h-4" />
                    <Skeleton className="w-full h-4" />
                    <Skeleton className="w-2/3 h-4" />
                  </div>
                </div>
              ) : (
                <>
                  <div className={cn(
                    "w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-10 transition-all duration-500 group-hover:scale-110 group-hover:rotate-6",
                    feature.color === "cyan" ? "bg-cyan-500/10" : 
                    feature.color === "blue" ? "bg-blue-500/10" :
                    feature.color === "purple" ? "bg-purple-500/10" : "bg-orange-500/10"
                  )}>
                    <div className="group-hover:scale-125 transition-transform">
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-6 group-hover:text-cyan-400 transition-colors">{feature.title}</h3>
                  <p className="text-slate-400 font-medium leading-relaxed">
                    {feature.desc}
                  </p>
                  
                  <div className="mt-10 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 group-hover:text-white transition-colors cursor-pointer">
                    Explore Tech <ArrowUpRight size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </div>
                </>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
