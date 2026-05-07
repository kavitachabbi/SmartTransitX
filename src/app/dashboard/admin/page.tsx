"use client";
import Sidebar from "@/components/Sidebar";
import DashboardNav from "@/components/DashboardNav";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { insforge } from "@/lib/insforge";
import { 
  TrendingUp, 
  Users, 
  CheckCircle2, 
  Clock, 
  Filter,
  Download,
  AlertTriangle,
  Activity,
  History,
  ArrowRight,
  ShieldCheck,
  Search,
  MoreHorizontal,
  MapPin,
  BarChart3
} from "lucide-react";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

// Module Imports
import TrafficCommandCenter from "@/components/TrafficCommandCenter";
import ComplaintManagement from "@/components/ComplaintManagement";
import TrafficAlerts from "@/components/TrafficAlerts";
import LiveMapPanel from "@/components/LiveMapPanel";
import { getDashboardStats, getAllPotholeReports } from "@/lib/api";
import { useRealtime } from "@/context/RealtimeContext";

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalPotholes: 0,
    resolvedPotholes: 0,
    activeTrafficReports: 0,
    activeAlerts: 0
  });
  
  const { isConnected, subscribeToChannel } = useRealtime();
  const { showToast } = useToast();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "authority")) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    async function loadData() {
      setIsDataLoading(true);
      try {
        const [dashboardStats, allReports] = await Promise.all([
          getDashboardStats(),
          getAllPotholeReports()
        ]);
        setStats(dashboardStats);
        
        const mappedReports = allReports.map(r => ({
          id: r.id,
          location_name: r.location_name,
          user: r.user_id.slice(0, 8),
          status: r.status,
          priority: r.severity.charAt(0).toUpperCase() + r.severity.slice(1),
          time: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          image: r.image_url
        }));
        
        setReports(mappedReports);
        showToast("Satellite links established. Data grid synchronized.", "success");
      } catch (err) {
        console.error("Dashboard data load failed:", err);
      } finally {
        setIsDataLoading(false);
      }
    }

    loadData();

    if (isConnected) {
      subscribeToChannel('potholes');
      subscribeToChannel('alerts');

      const handlePotholeUpdate = async () => {
        const [newStats, newReports] = await Promise.all([
          getDashboardStats(),
          getAllPotholeReports()
        ]);
        setStats(newStats);
        
        const mappedReports = newReports.map(r => ({
          id: r.id,
          location_name: r.location_name,
          user: r.user_id.slice(0, 8),
          status: r.status,
          priority: r.severity.charAt(0).toUpperCase() + r.severity.slice(1),
          time: new Date(r.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          image: r.image_url
        }));
        
        setReports(mappedReports);
      };

      insforge.realtime.on('pothole_created', handlePotholeUpdate);
      insforge.realtime.on('pothole_updated', handlePotholeUpdate);

      return () => {
        insforge.realtime.off('pothole_created', handlePotholeUpdate);
        insforge.realtime.off('pothole_updated', handlePotholeUpdate);
      };
    }
  }, [isConnected, subscribeToChannel, showToast]);

  if (isLoading || !user) return null;

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <OverviewPanel reports={reports} isDataLoading={isDataLoading} stats={stats} />;
      case "potholes": return <PotholeReportsPanel reports={reports} />;
      case "traffic": return <TrafficCommandCenter onClose={() => setActiveTab("overview")} />;
      case "complaints": return <ComplaintManagement onClose={() => setActiveTab("overview")} />;
      case "alerts": return <TrafficAlerts onClose={() => setActiveTab("overview")} />;
      case "map": return <LiveMapPanel />;
      case "settings": return <AnalyticsPanel />;
      default: return <OverviewPanel reports={reports} isDataLoading={isDataLoading} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-cyan-500/30">

      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="lg:ml-64 transition-all duration-300">
        <DashboardNav />
        
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// --- ANALYTICS PANEL ---
function AnalyticsPanel() {
  return (
    <div className="space-y-10">
       <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black italic tracking-tighter uppercase">Predictive Intelligence & Analytics</h2>
          <button className="glass px-6 py-3 rounded-xl text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] border-cyan-500/20">
             Re-calculate Grid Models
          </button>
       </div>

       <div className="grid lg:grid-cols-2 gap-8">
          <div className="glass-card p-10 rounded-[3rem] border-white/5 space-y-8">
             <h3 className="text-xl font-black italic uppercase text-slate-400">Response Latency Trends</h3>
             <div className="h-64 flex items-end gap-3 px-4">
                {[45, 82, 56, 94, 61, 88, 73].map((val, i) => (
                  <motion.div 
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${val}%` }}
                    className="flex-1 bg-gradient-to-t from-cyan-500/10 to-cyan-500 rounded-t-xl relative group"
                  >
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {val}%
                     </div>
                  </motion.div>
                ))}
             </div>
             <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
             </div>
          </div>

          <div className="glass-card p-10 rounded-[3rem] border-white/5 space-y-8">
             <h3 className="text-xl font-black italic uppercase text-slate-400">Resource Distribution</h3>
             <div className="space-y-8">
                {[
                  { label: "AI Compute Load", val: 82, color: "bg-cyan-500" },
                  { label: "Cloud Bandwidth", val: 45, color: "bg-purple-500" },
                  { label: "Active Nodes", val: 94, color: "bg-green-500" },
                  { label: "Energy Grid", val: 24, color: "bg-orange-500" },
                ].map(stat => (
                  <div key={stat.label} className="space-y-3">
                     <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                        <span className="text-slate-400">{stat.label}</span>
                        <span className="text-white">{stat.val}%</span>
                     </div>
                     <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className={cn("h-full", stat.color)}
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.val}%` }}
                        />
                     </div>
                  </div>
                ))}
             </div>
          </div>
       </div>
    </div>
  );
}

// --- OVERVIEW PANEL ---
function OverviewPanel({ reports, isDataLoading, stats }: any) {
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredReports = reports.filter((r: any) => {
    const matchesFilter = filter === "All" || r.priority === filter;
    const matchesSearch = (r.location_name || r.location || "").toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (r.id || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Global Admin Console</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 uppercase italic tracking-tighter">Authority Control Center</h1>
          <p className="text-slate-400 text-lg">Centralized monitoring and infrastructure command.</p>
        </div>
        
        <div className="flex gap-4">
          <button className="glass px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-white/10 border border-white/10 transition-all text-sm font-bold">
            <Download size={18} /> EXPORT DATA
          </button>
          <button className="neon-gradient px-8 py-3 rounded-2xl text-black font-extrabold text-sm shadow-[0_0_25px_rgba(34,211,238,0.3)] hover:scale-105 transition-all flex items-center gap-2">
            COMMAND AI <ArrowRight size={16} />
          </button>
        </div>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[
          { label: "Active Incidents", value: stats.totalPotholes, change: "+12%", icon: <AlertTriangle />, color: "blue" },
          { label: "Resolved Today", value: stats.resolvedPotholes, change: "+5%", icon: <CheckCircle2 />, color: "green" },
          { label: "Fleet Status", value: 651, change: "-2%", icon: <Clock />, color: "orange" },
          { label: "Network Load", value: "94%", change: "+18%", icon: <Activity />, color: "purple" },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group">
            {isDataLoading ? (
              <div className="space-y-4">
                <Skeleton className="w-12 h-12 rounded-2xl" />
                <Skeleton className="w-full h-4" />
                <Skeleton className="w-2/3 h-8" />
              </div>
            ) : (
              <>
                <div className="flex justify-between items-start mb-6">
                  <div className="p-4 rounded-2xl bg-white/5 text-cyan-400 group-hover:rotate-12 transition-transform">
                    {stat.icon}
                  </div>
                  <span className="text-[10px] font-black text-green-400 flex items-center gap-1 bg-green-500/10 px-2 py-1 rounded-lg">
                    <TrendingUp size={12} /> {stat.change}
                  </span>
                </div>
                <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</h3>
                <p className="text-3xl font-black italic">
                  {typeof stat.value === 'number' ? <AnimatedCounter value={stat.value} /> : stat.value}
                </p>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <div className="glass-card rounded-[3rem] p-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <h2 className="text-2xl font-bold flex items-center gap-3">
                <History size={24} className="text-cyan-400" /> Infrastructure Feed
              </h2>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search incidents..."
                    className="glass bg-white/5 border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:ring-1 focus:ring-cyan-500 outline-none w-48 transition-all focus:w-64"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/5 text-slate-500 text-[10px] uppercase tracking-[0.2em] font-black">
                    <th className="pb-6">Ref ID</th>
                    <th className="pb-6">Incident Location</th>
                    <th className="pb-6">Priority</th>
                    <th className="pb-6">Execution Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredReports.map((report: any) => (
                    <tr key={report.id} className="group hover:bg-white/[0.03] transition-all">
                      <td className="py-6 font-mono text-xs text-cyan-400 font-black">{report.id}</td>
                      <td className="py-6">
                        <p className="text-sm font-bold text-slate-200 mb-0.5">{report.location_name}</p>
                        <p className="text-[10px] text-slate-500 font-medium">Logged by {report.user}</p>
                      </td>
                      <td className="py-6">
                        <span className={cn(
                          "text-[10px] uppercase tracking-widest font-black px-3 py-1.5 rounded-lg border",
                          report.priority === 'High' ? 'border-red-500/30 text-red-400 bg-red-500/5' : 
                          report.priority === 'Medium' ? 'border-orange-500/30 text-orange-400 bg-orange-500/5' :
                          'border-cyan-500/30 text-cyan-400 bg-cyan-500/5'
                        )}>
                          {report.priority}
                        </span>
                      </td>
                      <td className="py-6 text-xs font-bold">{report.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-12">
           <div className="glass-card rounded-[3rem] p-10 relative overflow-hidden group">
            <h2 className="text-2xl font-bold mb-8">Grid Heatmap</h2>
            <div className="aspect-square bg-[#01040a] rounded-[2rem] relative overflow-hidden border border-white/5">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #334155 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
              <div className="absolute top-1/4 left-1/3 w-32 h-32 bg-red-500/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-cyan-400 rounded-full border border-white shadow-[0_0_10px_rgba(34,211,238,1)]" />
            </div>
          </div>

          <div className="glass-card rounded-[3rem] p-10 relative overflow-hidden">
            <h3 className="text-xl font-bold mb-8">Efficiency</h3>
            <div className="space-y-8">
              <div>
                <div className="flex justify-between mb-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  <span>Response Time</span>
                  <span className="text-cyan-400">4.2m AVG</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[85%] h-full bg-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- POTHOLE REPORTS PANEL ---
function PotholeReportsPanel({ reports }: any) {
  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
         <h2 className="text-3xl font-black italic tracking-tighter uppercase">Infrastructure Anomalies</h2>
         <button className="glass px-6 py-3 rounded-xl border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all">
            Download Batch Log
         </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
         {reports.map((report: any) => (
           <div key={report.id} className="glass-card p-8 rounded-[3rem] border-white/5 hover:border-cyan-500/30 transition-all group overflow-hidden relative">
              <div className="aspect-video rounded-[2rem] bg-slate-900 border border-white/5 mb-6 relative overflow-hidden">
                 <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=400')] bg-cover bg-center group-hover:scale-110 transition-transform duration-700" />
                 <div className="absolute top-4 right-4 p-2 glass rounded-lg text-[8px] font-black uppercase tracking-widest text-white">
                    {report.priority} PRIORITY
                 </div>
              </div>
              
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">{report.id}</span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{report.time}</span>
                 </div>
                 <h4 className="text-xl font-black italic text-white group-hover:text-cyan-400 transition-colors uppercase">{report.location_name}</h4>
                 <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                    <button className="flex-1 py-3 rounded-xl bg-cyan-500/10 text-cyan-400 text-[10px] font-black uppercase tracking-widest border border-cyan-500/20 hover:bg-cyan-500/20 transition-all">
                       Deploy Repair
                    </button>
                    <button className="p-3 rounded-xl bg-white/5 text-slate-500 hover:text-white transition-all">
                       <MoreHorizontal size={16} />
                    </button>
                 </div>
              </div>
           </div>
         ))}
      </div>
    </div>
  );
}


