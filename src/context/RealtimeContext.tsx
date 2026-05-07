"use client";
import React, { createContext, useContext, useEffect, useState } from 'react';
import { insforge } from '@/lib/insforge';
import { useToast } from '@/components/ui/Toast';

interface RealtimeContextType {
  isConnected: boolean;
  subscribeToChannel: (channel: string) => Promise<void>;
  unsubscribeFromChannel: (channel: string) => void;
}

const RealtimeContext = createContext<RealtimeContextType | undefined>(undefined);

export const RealtimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const setupRealtime = async () => {
      try {
        // 1. Connect to WebSocket
        await insforge.realtime.connect();

        // 2. Listen for connection events
        insforge.realtime.on('connect', () => {
          console.log('📡 Satellite Uplink Established');
          setIsConnected(true);
        });

        insforge.realtime.on('disconnect', (reason) => {
          console.warn('📡 Satellite Uplink Lost:', reason);
          setIsConnected(false);
        });

        insforge.realtime.on('connect_error', (err) => {
          console.error('📡 Uplink Protocol Error:', err);
          setIsConnected(false);
        });

        // 3. Global Emergency Alerts Subscription
        await insforge.realtime.subscribe('alerts');

        insforge.realtime.on('emergency_alert', (payload) => {
          toast({
            title: payload.title,
            description: payload.message,
            variant: payload.priority === 'high' ? 'destructive' : 'default',
          });
        });

      } catch (error) {
        console.error('Failed to initialize orbital sync:', error);
      }
    };

    setupRealtime();

    return () => {
      insforge.realtime.disconnect();
    };
  }, [toast]);

  const subscribeToChannel = async (channel: string) => {
    const { ok, error } = await insforge.realtime.subscribe(channel);
    if (!ok) {
      console.error(`Failed to sync with channel ${channel}:`, error);
    }
  };

  const unsubscribeFromChannel = (channel: string) => {
    insforge.realtime.unsubscribe(channel);
  };

  return (
    <RealtimeContext.Provider value={{ isConnected, subscribeToChannel, unsubscribeFromChannel }}>
      {children}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (context === undefined) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
};
