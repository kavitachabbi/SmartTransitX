"use client";
import Sidebar from "@/components/Sidebar";
import DashboardNav from "@/components/DashboardNav";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  History,
  Camera,
  MapPin,
  TrendingUp,
  Bell,
  Navigation,
  ArrowRight
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import LiveMap from "@/components/LiveMap";
import { getPotholeReportsByUser, getActiveAlerts, getDashboardStats } from "@/lib/api";
import { PotholeReport, Alert } from "@/types/database";

const userReports = [
  { id: "#RT-2091", type: "Pothole", location: "5th Avenue, NYC", status: "In Progress", time: "10m ago", priority: "High" },
  { id: "#RT-1982", type: "Traffic", location: "Main St, Brooklyn", status: "Resolved", time: "2 days ago", priority: "Medium" },
  { id: "#RT-1875", type: "Street Light", location: "Broadway, NYC", status: "Resolved", time: "1 week ago", priority: "Low" },
];

const notifications = [
  { id: 1, title: "Report Update", message: "Your report #RT-1982 has been resolved.", time: "2h ago", type: "success" },
  { id: 2, title: "Critical Alert", message: "Severe weather may affect road visibility.", time: "5h ago", type: "warning" },
  { id: 3, title: "Community Goal", message: "You've earned 50 impact points today!", time: "1d ago", type: "info" },
];

import { useRealtime } from "@/context/RealtimeContext";
import { insforge } from "@/lib/insforge";

export default function UserDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { isConnected, subscribeToChannel } = useRealtime();
  const [reports, setReports] = useState<PotholeReport[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState({ totalReports: 0, resolved: 0, impact: 0 });
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [showAllReports, setShowAllReports] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "citizen")) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  const fetchData = async () => {
    if (!user?.id) return;
    
    try {
      const [userReports, activeAlerts, dashboardStats] = await Promise.all([
        getPotholeReportsByUser(user.id),
        getActiveAlerts(),
        getDashboardStats()
      ]);
      
      setReports(userReports);
      setAlerts(activeAlerts);
      setStats({
        totalReports: dashboardStats.totalPotholes,
        resolved: dashboardStats.resolvedPotholes,
        impact: (dashboardStats.totalPotholes * 50) + (dashboardStats.resolvedPotholes * 100)
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      showToast("Error syncing with grid telemetry", "error");
    } finally {
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoading && user) {
      fetchData();
    }
  }, [user, isLoading, showToast]);

  // Real-time Dashboard Synchronization
  useEffect(() => {
    if (isConnected && user) {
      subscribeToChannel('potholes');
      subscribeToChannel('alerts');

      const handlePotholeUpdate = (payload: any) => {
        // Update user's own reports if they were updated
        if (payload.user_id === user.id || reports.some(r => r.id === payload.id)) {
          setReports(prev => prev.map(p => p.id === payload.id ? { ...p, ...payload } : p));
          
          // If a report was resolved, update stats
          if (payload.status === 'resolved') {
            setStats(prev => ({ ...prev, resolved: prev.resolved + 1, impact: prev.impact + 100 }));
            showToast(`Report ${payload.id.slice(0,8)} has been resolved!`, "success");
          }
        }
      };

      const handleEmergencyAlert = (payload: any) => {
        setAlerts(prev => [payload as Alert, ...prev]);
        showToast(payload.title, "info");
      };

      insforge.realtime.on('pothole_updated', handlePotholeUpdate);
      insforge.realtime.on('emergency_alert', handleEmergencyAlert);

      return () => {
        insforge.realtime.off('pothole_updated', handlePotholeUpdate);
        insforge.realtime.off('emergency_alert', handleEmergencyAlert);
      };
    }
  }, [isConnected, user, reports, subscribeToChannel, showToast]);

  if (isLoading || !user) return null;

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      <Sidebar />
      
      <main className="lg:ml-64 transition-all duration-300">
        <DashboardNav />
        
        <div className="p-8 space-y-12">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Citizen Portal Active</span>
              </div>
              <h1 className="text-4xl font-bold tracking-tight mb-2">Hello, {user.name.split(' ')[0]}</h1>
              <p className="text-slate-400 text-lg">Your community impact is making a difference.</p>
            </motion.div>
            
            <Link href="/report" className="neon-gradient px-8 py-4 rounded-2xl text-black font-extrabold text-sm shadow-[0_0_25px_rgba(34,211,238,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
              <Camera size={18} /> EXPLORE DEMO
            </Link>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { label: "Reports Filed", value: stats.totalReports, icon: <AlertTriangle />, color: "cyan", change: `+${reports.filter(r => new Date(r.created_at || '').getTime() > Date.now() - 7*24*60*60*1000).length} this week` },
              { label: "Resolved", value: stats.resolved, icon: <CheckCircle2 />, color: "green", change: `${stats.totalReports > 0 ? Math.round((stats.resolved / stats.totalReports) * 100) : 0}% Success rate` },
              { label: "Impact Score", value: stats.impact, icon: <TrendingUp />, color: "purple", change: "Top 15% of city" },
            ].map((stat, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group"
              >
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
                   {stat.icon}
                </div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 rounded-xl bg-white/5 text-cyan-400">{stat.icon}</div>
                  <span className="text-slate-400 font-bold text-sm uppercase tracking-widest">{stat.label}</span>
                </div>
                <div className="text-4xl font-black mb-2">{isDataLoading ? <Skeleton className="w-20 h-10" /> : stat.value}</div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.change}</p>
              </motion.div>
            ))}
          </div>

          {/* Map and Notifications */}
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-12">
              {/* Simplified Live Map for Dashboard */}
              <div className="glass-card rounded-[3rem] p-10 relative overflow-hidden h-[500px]">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <Navigation size={24} className="text-cyan-400" /> Infrastructure Radar
                  </h2>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-green-500" /> Live Data
                  </div>
                </div>
                
                <div className="relative h-full w-full bg-[#01040a] rounded-[2rem] border border-white/5 overflow-hidden">
                  <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
                  {/* Mock Map Markers */}
                  <div className="absolute top-1/4 left-1/3 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
                  <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-orange-500 rounded-full border-2 border-white shadow-[0_0_10px_rgba(249,115,22,0.8)]" />
                  <div className="absolute bottom-1/3 right-1/4 w-4 h-4 bg-cyan-500 rounded-full border-2 border-white shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                  
                  <div className="absolute bottom-6 left-6 glass p-4 rounded-2xl border-white/10">
                    <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Your Location</p>
                    <p className="text-xs font-bold">Broadway & 42nd St</p>
                  </div>
                </div>
              </div>

              {/* Reports List */}
              <div className="glass-card rounded-[3rem] p-10">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-2xl font-bold flex items-center gap-3">
                    <History size={24} className="text-cyan-400" /> My Report History
                  </h2>
                  <button className="text-xs font-bold text-slate-500 hover:text-white transition-colors">View All</button>
                </div>
                <div className="space-y-4">
                  {isDataLoading ? (
                    [...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-3xl" />)
                  ) : reports.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 font-bold italic">No reports logged in the grid yet.</div>
                  ) : (
                    reports.slice(0, showAllReports ? undefined : 3).map((report) => (
                      <div key={report.id} className="group flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/5 hover:border-white/10 transition-all">
                        <div className="flex items-center gap-6">
                          <div className={cn(
                            "w-14 h-14 rounded-2xl flex items-center justify-center border transition-transform group-hover:scale-110",
                            report.severity === 'high' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                          )}>
                            <MapPin size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-lg">{report.title}</h4>
                            <p className="text-sm text-slate-400 font-medium mb-1">{report.location_name}</p>
                            <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">{report.id.slice(0,8)} • {new Date(report.created_at || '').toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3">
                          <span className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-black tracking-widest uppercase",
                            report.status === 'resolved' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                          )}>
                            {report.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Notifications Sidebar */}
            <div className="space-y-8">
              <div className="glass-card rounded-[3rem] p-10 h-full flex flex-col">
                <h2 className="text-2xl font-bold mb-10 flex items-center gap-3">
                  <Bell size={24} className="text-cyan-400" /> Intel Feed
                </h2>
                <div className="space-y-6">
                  {alerts.length === 0 ? (
                    <div className="text-center py-8 text-slate-600 font-bold italic">No active intel at this time.</div>
                  ) : (
                    alerts.map((alert) => (
                      <div key={alert.id} className="relative p-6 bg-white/5 rounded-[2rem] border border-white/5 hover:bg-white/[0.08] transition-all cursor-pointer group">
                        <div className={cn(
                          "absolute top-6 right-6 w-2 h-2 rounded-full",
                          alert.priority === 'high' ? 'bg-orange-500' : 'bg-cyan-500'
                        )} />
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">{new Date(alert.created_at || '').toLocaleTimeString()}</p>
                        <h4 className="font-bold mb-2 group-hover:text-cyan-400 transition-colors">{alert.title}</h4>
                        <p className="text-sm text-slate-400 font-medium leading-relaxed">{alert.message}</p>
                      </div>
                    ))
                  )}
                </div>
                <button className="w-full mt-10 py-5 glass rounded-[1.5rem] font-bold text-slate-400 hover:text-white transition-all flex items-center justify-center gap-2">
                  Clear All Intel
                </button>
                
                {/* Impact Level Card */}
                <div className="mt-auto pt-10">
                  <div className="p-8 bg-cyan-500/5 rounded-[2.5rem] border border-cyan-500/10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-10">
                      <TrendingUp size={64} className="text-cyan-400" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-widest text-cyan-500 mb-4">Community Level</p>
                    <h3 className="text-3xl font-black mb-4 italic">Visionary</h3>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                      <div className="w-[75%] h-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 mt-4">150 points until next rank</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
