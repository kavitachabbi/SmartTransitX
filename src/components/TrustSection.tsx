"use client";
import { motion } from "framer-motion";
import { AnimatedCounter } from "./ui/AnimatedCounter";
import { ShieldCheck, Award, Users2, Building2 } from "lucide-react";

const impactStats = [
  { label: "Potholes Fixed", value: 12842, icon: <ShieldCheck className="text-green-400" /> },
  { label: "Active Cities", value: 48, icon: <Building2 className="text-blue-400" /> },
  { label: "Lives Improved", value: 850000, icon: <Users2 className="text-purple-400" /> },
  { label: "Innovation Awards", value: 12, icon: <Award className="text-cyan-400" /> },
];

export default function TrustSection() {
  return (
    <section className="py-32 px-6 relative overflow-hidden bg-[#020617]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-blue-600/5 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-bold mb-6"
          >
            Trusted by <span className="neon-text">Progressive Cities</span>
          </motion.h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            SmartTransitX is the leading AI infrastructure partner for modern municipalities worldwide.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {impactStats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="glass p-8 rounded-[2.5rem] border-white/5 text-center group hover:border-cyan-500/20 transition-all"
            >
              <div className="w-14 h-14 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                {stat.icon}
              </div>
              <p className="text-3xl md:text-5xl font-bold mb-2">
                <AnimatedCounter value={stat.value} />
                {stat.label === "Lives Improved" && "+"}
              </p>
              <p className="text-slate-500 font-semibold tracking-wider uppercase text-xs">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-24 flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale hover:grayscale-0 transition-all">
          <div className="text-2xl font-bold tracking-tighter">MUNICH_CITY</div>
          <div className="text-2xl font-bold tracking-tighter italic">TOKYO_METRO</div>
          <div className="text-2xl font-bold tracking-tighter">SAN_FRAN_GOV</div>
          <div className="text-2xl font-bold tracking-tighter">DUBAI_ROADS</div>
        </div>
      </div>
    </section>
  );
}
