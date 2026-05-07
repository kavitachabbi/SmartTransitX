"use client";
import { useState, useEffect, useRef } from "react";
import { getAllComplaints, updateComplaintStatus, createComplaint, uploadImage } from "@/lib/api";
import { insforge } from "@/lib/insforge";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/Toast";
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Filter, 
  MapPin, 
  MessageSquare, 
  Plus, 
  Search, 
  ThumbsUp, 
  Trash2, 
  User, 
  X,
  Image as ImageIcon,
  ChevronRight,
  ShieldAlert,
  BarChart3,
  Layers,
  ArrowUpRight,
  Download,
  MoreVertical,
  Flag,
  Calendar,
  Zap,
  Lock,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

interface Complaint {
  id: string;
  title: string;
  description: string;
  status: "pending" | "in-progress" | "resolved";
  priority: "low" | "medium" | "high";
  date: string;
  location: string;
  votes: number;
  reporter: string;
  category: string;
  image_url?: string;
}

const MOCK_COMPLAINTS: Complaint[] = [
  {
    id: "CMP-001",
    title: "Broken Streetlight on Broadway",
    description: "Main streetlight has been flickering for 3 days, causing safety concerns at night.",
    status: "pending",
    priority: "medium",
    date: "2024-05-01",
    location: "Broadway & 42nd St",
    votes: 12,
    reporter: "John Doe",
    category: "Infrastructure",
    image_url: "https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "CMP-002",
    title: "Heavy Pothole near Park Ave",
    description: "Deep pothole causing vehicle damage. Needs urgent repair.",
    status: "in-progress",
    priority: "high",
    date: "2024-05-03",
    location: "Park Avenue North",
    votes: 45,
    reporter: "Jane Smith",
    category: "Road Safety",
    image_url: "https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: "CMP-003",
    title: "Graffiti in Subway Entrance",
    description: "Extensive graffiti at the West Side entrance.",
    status: "resolved",
    priority: "low",
    date: "2024-04-28",
    location: "West Side Station",
    votes: 3,
    reporter: "Mike Ross",
    category: "Sanitation",
    image_url: "https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=400"
  }
];

interface ComplaintManagementProps {
  onClose: () => void;
}

export default function ComplaintManagement({ onClose }: ComplaintManagementProps) {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    async function fetchComplaints() {
      try {
        const data = await getAllComplaints();
        if (data) setComplaints(data as any);
      } catch (error) {
        console.error("Failed to load complaints:", error);
      }
    }
    fetchComplaints();

    insforge.realtime.connect().then(() => {
      insforge.realtime.subscribe('complaints');
      insforge.realtime.on('INSERT_complaint', (payload: any) => {
        setComplaints(prev => [payload.record, ...prev]);
      });
      insforge.realtime.on('UPDATE_complaint', (payload: any) => {
        setComplaints(prev => prev.map(c => c.id === payload.id ? payload.record : c));
      });
    });

    return () => {
      insforge.realtime.unsubscribe('complaints');
      // don't disconnect entirely if other components use it, but safe to unsubscribe
    };
  }, []);
  const [activeTab, setActiveTab] = useState<"all" | "my" | "nearby">("all");
  const [isAdding, setIsAdding] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);

  // Render different views based on role
  if (!user) return <GuestView onClose={onClose} />;
  
  if (user.role === "authority") {
    return (
      <AuthorityView 
        complaints={complaints} 
        onClose={onClose} 
        onUpdateStatus={async (id: string, status: string) => {
          try {
            await updateComplaintStatus(id, status);
            setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
          } catch (e) {
            console.error("Failed to update status", e);
          }
        }}
      />
    );
  }

  return (
    <CitizenView 
      complaints={complaints} 
      onClose={onClose} 
      onAdd={() => setIsAdding(true)}
      selectedComplaint={selectedComplaint}
      setSelectedComplaint={setSelectedComplaint}
    />
  );
}

// --- GUEST VIEW ---
function GuestView({ onClose }: { onClose: () => void }) {
  return (
    <div className="w-full max-w-4xl mx-auto glass rounded-[3.5rem] p-12 border-white/10 text-center relative overflow-hidden">
      <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
         <Lock size={200} className="text-cyan-400" />
      </div>
      
      <div className="relative z-10 flex flex-col items-center gap-8 py-10">
         <div className="w-24 h-24 rounded-[2rem] bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
            <ShieldAlert size={48} />
         </div>
         <div className="space-y-4">
            <h2 className="text-4xl font-black italic tracking-tighter uppercase">Secure Protocol Required</h2>
            <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
              Login to the Smart City Grid to raise, track, and manage infrastructure complaints.
            </p>
         </div>
         
         <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
            {[1, 2].map(i => (
              <div key={i} className="glass p-6 rounded-3xl border-white/5 opacity-30 grayscale blur-[2px]">
                 <div className="w-10 h-10 rounded-lg bg-white/5 mb-4" />
                 <div className="h-4 w-3/4 bg-white/5 rounded-full mb-2" />
                 <div className="h-3 w-1/2 bg-white/5 rounded-full" />
              </div>
            ))}
         </div>

         <div className="flex gap-4">
            <button className="neon-gradient px-10 py-4 rounded-2xl text-black font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
               Redirect to Neural Login
            </button>
            <button onClick={onClose} className="glass px-10 py-4 rounded-2xl text-white font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all">
               Return to Grid
            </button>
         </div>
      </div>
    </div>
  );
}

// --- CITIZEN VIEW ---
function CitizenView({ complaints, onClose, onAdd, selectedComplaint, setSelectedComplaint }: any) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isReporting, setIsReporting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "Infrastructure",
    description: "",
    images: [] as string[]
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    showToast("Uploading infrastructure telemetry...", "info");
    try {
      const url = await uploadImage(file);
      setFormData(prev => ({ ...prev, images: [...prev.images, url] }));
      showToast("Telemetry synced successfully", "success");
    } catch (error) {
      showToast("Upload failed. Grid interference detected.", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      showToast("Please fill in all telemetry fields", "error");
      return;
    }

    setIsSubmitting(true);
    showToast("Transmitting report to grid...", "info");
    
    try {
      await createComplaint({
        user_id: user.id,
        title: formData.title,
        description: formData.description,
        category: formData.category,
        image_url: formData.images[0] || "",
        status: 'pending',
        priority: 'medium',
        latitude: 0, // In a real app, we'd use current position
        longitude: 0,
        address: "Citizen Location",
        votes: 0
      });

      showToast("Report successfully indexed in city database", "success");
      setIsReporting(false);
      setFormData({ title: "", category: "Infrastructure", description: "", images: [] });
    } catch (error) {
      showToast("Transmission failed. Re-trying authorized...", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-20 relative">
      <div className="flex items-center justify-between glass p-8 rounded-[2.5rem] border-white/5">
         <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 flex items-center justify-center text-purple-400 border border-purple-500/20">
               <Zap size={24} />
            </div>
            <div>
               <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">Citizen Interaction Hub</h2>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Smart Governance Portal</p>
            </div>
         </div>
         <div className="flex gap-4">
            <button 
              onClick={() => setIsReporting(true)}
              className="neon-gradient px-8 py-3 rounded-xl text-black font-black text-[10px] uppercase tracking-[0.2em] shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:scale-105 transition-all flex items-center gap-2"
            >
               <Plus size={16} /> Raise Complaint
            </button>
            <button onClick={onClose} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all">
               <X size={20} />
            </button>
         </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
         {/* Sidebar: Navigation & Filters */}
         <div className="lg:col-span-3 space-y-6">
            <div className="glass rounded-[2.5rem] p-6 border-white/5">
               <div className="space-y-2">
                  {["All Issues", "My Reports", "Nearby", "Resolved"].map(tab => (
                    <button 
                      key={tab}
                      className={cn(
                        "w-full text-left px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-between group",
                        tab === "All Issues" ? "bg-white/5 text-cyan-400 border border-white/5" : "text-slate-500 hover:text-slate-300 hover:bg-white/[0.02]"
                      )}
                    >
                      {tab}
                      <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
               </div>
            </div>

            <div className="glass rounded-[2.5rem] p-8 border-white/5 bg-gradient-to-br from-purple-500/5 to-transparent">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">Social Validation</p>
               <div className="space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                        <ThumbsUp size={18} />
                     </div>
                     <div>
                        <p className="text-xl font-black italic leading-none">1.2k+</p>
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Active Upvotes</p>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Main Content: Complaint List */}
         <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
               {isReporting ? (
                 <motion.div
                   key="reporting-form"
                   initial={{ opacity: 0, y: 20 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, scale: 0.95 }}
                   className="glass rounded-[3.5rem] p-10 border-white/10"
                 >
                    <div className="flex items-center gap-4 mb-10">
                       <button onClick={() => setIsReporting(false)} className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-all">
                          <X size={20} />
                       </button>
                       <h3 className="text-2xl font-black italic tracking-tighter uppercase">New Incident Report</h3>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                       <div className="grid md:grid-cols-2 gap-8">
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Subject</label>
                             <input 
                                type="text" 
                                value={formData.title}
                                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="e.g. Broken Water Pipe" 
                                className="w-full glass bg-white/[0.02] border-white/10 rounded-2xl p-4 text-sm outline-none focus:border-cyan-500/40" 
                             />
                          </div>
                          <div className="space-y-3">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Category</label>
                             <select 
                                value={formData.category}
                                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                className="w-full glass bg-white/[0.02] border-white/10 rounded-2xl p-4 text-sm outline-none focus:border-cyan-500/40 appearance-none bg-slate-900"
                             >
                                <option>Infrastructure</option>
                                <option>Sanitation</option>
                                <option>Road Safety</option>
                             </select>
                          </div>
                       </div>
                       
                       <div className="space-y-3">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Telemetry Details</label>
                          <textarea 
                             value={formData.description}
                             onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                             placeholder="Describe the structural anomaly..." 
                             className="w-full glass bg-white/[0.02] border-white/10 rounded-[2rem] p-6 text-sm outline-none focus:border-cyan-500/40 h-32 resize-none" 
                          />
                       </div>

                       <input 
                          type="file" 
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                          className="hidden" 
                          accept="image/*"
                       />

                       <div 
                          onClick={() => fileInputRef.current?.click()}
                          className={cn(
                            "border-2 border-dashed border-white/5 rounded-[2.5rem] p-12 text-center group hover:border-cyan-500/30 transition-all cursor-pointer relative overflow-hidden",
                            uploadingImage && "opacity-50 pointer-events-none"
                          )}
                       >
                          {formData.images.length > 0 ? (
                            <div className="relative group/img">
                               <img src={formData.images[0]} alt="Telemetry Preview" className="max-h-48 mx-auto rounded-2xl shadow-2xl" />
                               <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity">
                                  <p className="text-white text-xs font-black uppercase">Click to change</p>
                               </div>
                            </div>
                          ) : (
                            <>
                               {uploadingImage ? (
                                 <Loader2 size={40} className="mx-auto mb-4 text-cyan-400 animate-spin" />
                               ) : (
                                 <ImageIcon size={40} className="mx-auto mb-4 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                               )}
                               <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                                  {uploadingImage ? "Synchronizing Data..." : "Upload Mission Media"}
                               </p>
                            </>
                          )}
                       </div>

                       <div className="flex gap-4">
                          <button 
                             type="submit"
                             disabled={isSubmitting || uploadingImage}
                             className="flex-1 neon-gradient py-5 rounded-2xl text-black font-black text-xs uppercase tracking-[0.2em] shadow-[0_0_30px_rgba(34,211,238,0.2)] hover:scale-[1.02] transition-all disabled:opacity-50"
                          >
                             {isSubmitting ? "TRANSMITTING..." : "Transmit Report"}
                          </button>
                          <button 
                             type="button"
                             onClick={() => setIsReporting(false)} 
                             className="px-10 py-5 rounded-2xl glass border-white/5 text-slate-500 hover:text-white transition-all uppercase text-[10px] font-black"
                          >
                             Abort
                          </button>
                       </div>
                    </form>
                 </motion.div>
               ) : (
                 <motion.div 
                   key="complaint-list"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   className="space-y-6"
                 >
                    {complaints.map((complaint: any, i: number) => (
                      <motion.div 
                        key={complaint.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => setSelectedComplaint(complaint)}
                        className="glass p-8 rounded-[3rem] border-white/5 hover:border-cyan-500/20 transition-all group cursor-pointer relative overflow-hidden"
                      >
                         <div className="flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-48 aspect-video rounded-2xl bg-slate-900 overflow-hidden relative border border-white/5">
                               <div 
                                 className="absolute inset-0 bg-cover bg-center opacity-60" 
                                 style={{ backgroundImage: `url(${complaint.image_url || 'https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=400'})` }}
                               />
                               <div className="absolute top-3 right-3 p-2 glass rounded-lg text-[8px] font-black text-white uppercase tracking-widest">
                                  {complaint.status}
                               </div>
                            </div>
                            
                            <div className="flex-1 space-y-4">
                               <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">ID: {complaint.id}</span>
                                     <span className={cn(
                                       "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                                       complaint.priority === 'high' ? "bg-red-500/20 text-red-400" : "bg-cyan-500/20 text-cyan-400"
                                     )}>
                                        {complaint.priority} priority
                                     </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] font-black text-slate-500">
                                     <Calendar size={12} /> {complaint.date}
                                  </div>
                               </div>
                               
                               <h4 className="text-2xl font-black italic text-white group-hover:text-cyan-400 transition-colors">{complaint.title}</h4>
                               <p className="text-sm text-slate-400 font-medium line-clamp-2 leading-relaxed">{complaint.description}</p>
                               
                               <div className="flex items-center gap-6 pt-4 border-t border-white/5">
                                  <div className="flex items-center gap-2 text-slate-500">
                                     <MapPin size={14} className="text-cyan-500" />
                                     <span className="text-[10px] font-black uppercase tracking-widest">{complaint.location}</span>
                                  </div>
                                  <div className="flex items-center gap-2 text-slate-500">
                                     <ThumbsUp size={14} className="text-purple-500" />
                                     <span className="text-[10px] font-black uppercase tracking-widest">{complaint.votes} Votes</span>
                                  </div>
                               </div>
                            </div>
                         </div>
                      </motion.div>
                    ))}
                 </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>

      {/* COMPLAINT DETAIL MODAL */}
      <AnimatePresence>
        {selectedComplaint && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setSelectedComplaint(null)}
               className="absolute inset-0 bg-[#020617]/90 backdrop-blur-md"
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="relative w-full max-w-4xl glass rounded-[4rem] border-white/10 p-12 overflow-hidden shadow-2xl"
             >
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                   <Zap size={200} className="text-cyan-400" />
                </div>
                
                <div className="flex justify-between items-start mb-12 relative z-10">
                   <div className="space-y-4">
                      <div className="flex items-center gap-4">
                         <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{selectedComplaint.id}</span>
                         <div className={cn(
                           "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                           selectedComplaint.status === 'resolved' ? "bg-green-500/10 text-green-400 border border-green-500/20" : 
                           selectedComplaint.status === 'in-progress' ? "bg-orange-500/10 text-orange-400 border border-orange-500/20" :
                           "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                         )}>
                            {selectedComplaint.status}
                         </div>
                      </div>
                      <h3 className="text-4xl font-black italic tracking-tighter uppercase">{selectedComplaint.title}</h3>
                   </div>
                   <button onClick={() => setSelectedComplaint(null)} className="p-4 bg-white/5 rounded-2xl text-slate-500 hover:text-white transition-all">
                      <X size={24} />
                   </button>
                </div>

                <div className="grid md:grid-cols-2 gap-12 relative z-10">
                   <div className="space-y-8">
                       <div className="aspect-video rounded-[2.5rem] bg-slate-900 border border-white/10 overflow-hidden relative">
                          <div 
                            className="absolute inset-0 bg-cover bg-center" 
                            style={{ backgroundImage: `url(${selectedComplaint.image_url || 'https://images.unsplash.com/photo-1545147418-4f1e65496f9b?auto=format&fit=crop&q=80&w=800'})` }}
                          />
                       </div>
                      
                      <div className="p-8 bg-white/5 rounded-[2.5rem] border border-white/5 space-y-4">
                         <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Progress Timeline</p>
                         <div className="relative pt-2">
                            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                               <motion.div 
                                 className="h-full bg-cyan-500"
                                 initial={{ width: 0 }}
                                 animate={{ width: selectedComplaint.status === 'resolved' ? "100%" : selectedComplaint.status === 'in-progress' ? "50%" : "10%" }}
                                 transition={{ duration: 1 }}
                               />
                            </div>
                            <div className="flex justify-between mt-4">
                               {["Logged", "Review", "Action", "Resolved"].map((step, i) => (
                                 <div key={step} className="flex flex-col items-center gap-1">
                                    <div className={cn(
                                      "w-3 h-3 rounded-full",
                                      (i === 0 || (i === 1 && selectedComplaint.status !== 'pending')) ? "bg-cyan-500" : "bg-white/10"
                                    )} />
                                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-tighter">{step}</span>
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-8">
                      <div className="space-y-4">
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Detailed Briefing</p>
                         <p className="text-slate-300 leading-relaxed font-medium">{selectedComplaint.description}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                         <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5">
                            <p className="text-[9px] font-black text-slate-600 uppercase mb-2">ETA Resolution</p>
                            <p className="text-lg font-black text-white italic">~48 Hours</p>
                         </div>
                         <div className="p-6 bg-white/5 rounded-[2rem] border border-white/5">
                            <p className="text-[9px] font-black text-slate-600 uppercase mb-2">Reporter</p>
                            <p className="text-lg font-black text-white italic">{selectedComplaint.reporter}</p>
                         </div>
                      </div>

                      <div className="pt-8 border-t border-white/5 space-y-4">
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Comment Grid</p>
                         <div className="flex gap-4">
                            <input type="text" placeholder="Add telemetry data..." className="flex-1 glass bg-white/[0.02] border-white/10 rounded-xl px-4 py-3 text-xs outline-none" />
                            <button className="p-3 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/20 hover:bg-cyan-500/30 transition-all">
                               <MessageSquare size={16} />
                            </button>
                         </div>
                      </div>
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- AUTHORITY VIEW ---
function AuthorityView({ complaints, onClose, onUpdateStatus }: any) {
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
    avgTime: "18.4h" // Still mock as we don't have duration data yet
  };


  return (
    <div className="w-full max-w-7xl mx-auto space-y-8 pb-20 relative">
       <div className="flex items-center justify-between glass p-8 rounded-[2.5rem] border-white/5">
         <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-500/20 flex items-center justify-center text-orange-400 border border-orange-500/20">
               <ShieldAlert size={24} />
            </div>
            <div>
               <h2 className="text-3xl font-black italic tracking-tighter uppercase leading-none">Authority Control Grid</h2>
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Infrastructure Moderation System</p>
            </div>
         </div>
         <div className="flex gap-4">
            <button className="glass px-6 py-3 rounded-xl text-white font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white/10 transition-all flex items-center gap-2">
               <Download size={16} /> Export Logs
            </button>
            <button onClick={onClose} className="p-3 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all">
               <X size={20} />
            </button>
         </div>
      </div>

      {/* STATS STRIP */}
      <div className="grid md:grid-cols-4 gap-6">
         {[
           { label: "Total Incidents", val: stats.total, icon: Layers, color: "text-white" },
           { label: "Active Pending", val: stats.pending, icon: AlertCircle, color: "text-orange-400" },
           { label: "SLA Resolution", val: stats.resolved, icon: CheckCircle2, color: "text-green-400" },
           { label: "Avg System Time", val: stats.avgTime, icon: Clock, color: "text-cyan-400" }
         ].map((stat, i) => (
           <motion.div 
             key={stat.label}
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ delay: i * 0.1 }}
             className="glass p-8 rounded-[2.5rem] border-white/5 relative overflow-hidden"
           >
              <div className="absolute top-0 right-0 p-6 opacity-5">
                 <stat.icon size={64} className={stat.color} />
              </div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{stat.label}</p>
              <p className={cn("text-4xl font-black italic", stat.color)}>{stat.val}</p>
           </motion.div>
         ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
         <div className="lg:col-span-8">
            <div className="glass rounded-[3.5rem] border-white/5 overflow-hidden">
               <div className="p-8 border-b border-white/5 flex items-center justify-between">
                  <h3 className="text-xl font-black italic tracking-tight uppercase">Master Incident Queue</h3>
                  <div className="flex gap-4">
                     <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                        <input type="text" placeholder="Filter Grid..." className="glass bg-white/[0.02] border-white/10 rounded-xl pl-12 pr-6 py-2.5 text-xs outline-none" />
                     </div>
                     <button className="p-2.5 bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all">
                        <Filter size={18} />
                     </button>
                  </div>
               </div>
               
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="border-b border-white/5">
                           <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Incident ID</th>
                           <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Report Title</th>
                           <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Priority</th>
                           <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Status</th>
                           <th className="px-8 py-6 text-[10px] font-black text-slate-500 uppercase tracking-widest">Action</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-white/5">
                        {complaints.map((c: any) => (
                          <tr key={c.id} className="hover:bg-white/[0.02] transition-colors group">
                             <td className="px-8 py-6">
                                <span className="text-[10px] font-black text-cyan-400 uppercase">{c.id}</span>
                             </td>
                             <td className="px-8 py-6">
                                <div>
                                   <p className="text-sm font-black text-white">{c.title}</p>
                                   <p className="text-[10px] text-slate-500">{c.location}</p>
                                </div>
                             </td>
                             <td className="px-8 py-6">
                                <span className={cn(
                                  "px-3 py-1 rounded text-[8px] font-black uppercase tracking-widest",
                                  c.priority === 'high' ? "bg-red-500/20 text-red-400" : "bg-cyan-500/20 text-cyan-400"
                                )}>{c.priority}</span>
                             </td>
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-2">
                                   <div className={cn(
                                     "w-2 h-2 rounded-full",
                                     c.status === 'resolved' ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : 
                                     c.status === 'in-progress' ? "bg-orange-500 animate-pulse" : "bg-cyan-500"
                                   )} />
                                   <span className="text-[10px] font-black uppercase text-slate-400">{c.status}</span>
                                </div>
                             </td>
                             <td className="px-8 py-6">
                                <div className="flex items-center gap-3">
                                   <button 
                                     onClick={() => onUpdateStatus(c.id, c.status === 'resolved' ? 'pending' : 'resolved')}
                                     className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-cyan-400 transition-all"
                                   >
                                      <CheckCircle2 size={16} />
                                   </button>
                                   <button className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-red-400 transition-all">
                                      <Trash2 size={16} />
                                   </button>
                                </div>
                             </td>
                          </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
         </div>

         {/* Authority Intelligence Sidebar */}
         <div className="lg:col-span-4 space-y-8">
            <div className="glass rounded-[3rem] p-8 border-white/5 relative overflow-hidden">
               <div className="flex items-center justify-between mb-8">
                  <h3 className="font-black italic tracking-tight uppercase">Hotspot Analysis</h3>
                  <BarChart3 size={20} className="text-cyan-400" />
               </div>
               
               <div className="space-y-6">
                  {[
                    { label: "Downtown Grid", val: 84, color: "bg-red-500" },
                    { label: "Park Avenue", val: 32, color: "bg-orange-500" },
                    { label: "West Side", val: 12, color: "bg-cyan-500" }
                  ].map(item => (
                    <div key={item.label} className="space-y-2">
                       <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
                          <span>{item.label}</span>
                          <span>{item.val}% Load</span>
                       </div>
                       <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            className={cn("h-full", item.color)}
                            initial={{ width: 0 }}
                            animate={{ width: `${item.val}%` }}
                            transition={{ duration: 1 }}
                          />
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="glass rounded-[3rem] p-8 border-purple-500/20 bg-purple-500/5 relative overflow-hidden">
               <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-xl bg-purple-400 text-black flex items-center justify-center">
                     <Zap size={24} />
                  </div>
                  <h3 className="font-black italic tracking-tight uppercase leading-none">Auto Priority</h3>
               </div>
               <p className="text-xs text-slate-400 font-medium mb-6 italic leading-relaxed">
                  System is automatically elevating priority for "Main Road" infrastructure incidents due to high traffic grid density.
               </p>
               <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-purple-400">
                  <span>Engine: Optimized</span>
                  <div className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
