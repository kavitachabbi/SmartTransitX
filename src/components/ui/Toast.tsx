"use client";
import React, { createContext, useContext, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastType = "success" | "error" | "info" | "warning";

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: any, type: ToastType = "info") => {
    const id = Math.random().toString(36).substring(2, 9);
    const messageString = typeof message === 'object' ? JSON.stringify(message) : String(message);
    setToasts((prev) => [...prev, { id, message: messageString, type }]);
    setTimeout(() => removeToast(id), 5000);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className={cn(
                "pointer-events-auto flex items-center gap-4 p-4 rounded-2xl glass border-white/10 shadow-2xl min-w-[300px]",
                toast.type === "success" && "border-green-500/30",
                toast.type === "error" && "border-red-500/30",
                toast.type === "warning" && "border-yellow-500/30",
                toast.type === "info" && "border-cyan-500/30"
              )}
            >
              <div className={cn(
                "p-2 rounded-xl bg-white/5",
                toast.type === "success" && "text-green-400",
                toast.type === "error" && "text-red-400",
                toast.type === "warning" && "text-yellow-400",
                toast.type === "info" && "text-cyan-400"
              )}>
                {toast.type === "success" && <CheckCircle size={20} />}
                {toast.type === "error" && <AlertTriangle size={20} />}
                {toast.type === "warning" && <AlertTriangle size={20} />}
                {toast.type === "info" && <Info size={20} />}
              </div>
              <p className="flex-1 text-sm font-medium text-slate-200">{toast.message}</p>
              <button 
                onClick={() => removeToast(toast.id)}
                className="p-1 hover:bg-white/5 rounded-lg text-slate-500 transition-colors"
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
