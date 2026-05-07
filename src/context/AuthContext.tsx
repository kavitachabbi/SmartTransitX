"use client";
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { insforge } from "@/lib/insforge";

interface User {
  id?: string;
  email: string;
  role: "citizen" | "authority";
  name: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  signup: (email: string, password: string, role: "citizen" | "authority", name: string) => Promise<{ user: User | null; requireEmailVerification: boolean }>;
  verifyEmail: (email: string, otp: string) => Promise<User>;
  resendVerification: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const loadUser = useCallback(async () => {
    try {
      const { data, error } = await insforge.auth.getCurrentUser();
      if (error) throw error;

      if (data?.user) {
        // Fetch additional profile data from 'users' table
        let { data: profile } = await insforge.database
          .from('users')
          .select()
          .eq('id', data.user.id)
          .single();
        
        // If profile doesn't exist, try to create it from metadata
        if (!profile && data.user.metadata) {
          const { role, name } = data.user.metadata as any;
          const { data: newProfile } = await insforge.database
            .from('users')
            .insert([{
              id: data.user.id,
              full_name: name || data.user.email?.split('@')[0],
              email: data.user.email,
              role: role || "citizen"
            }])
            .select()
            .single();
          profile = newProfile;
        }

        setUser({
          id: data.user.id,
          email: data.user.email || "",
          role: (profile?.role as any) || (data.user.metadata?.role as any) || "citizen",
          name: profile?.full_name || data.user.metadata?.name as string || data.user.email?.split('@')[0] || "User"
        });
      } else {
        setUser(null);
      }
    } catch (err: any) {
      // Handle unauthenticated state silently
      const msg = err?.message || "";
      if (!msg.includes("refresh token") && !msg.includes("not authenticated")) {
        console.error("Error loading user session:", err);
      }
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email: string, password: string): Promise<User> => {
    const { data, error } = await insforge.auth.signInWithPassword({ email, password });
    if (error) throw error;
    
    let role: "citizen" | "authority" = "citizen";
    let name = email.split('@')[0];
    
    if (data?.user) {
      let { data: profile } = await insforge.database
        .from('users')
        .select()
        .eq('id', data.user.id)
        .single();
      
      // Sync profile if missing but metadata exists
      if (!profile && data.user.metadata) {
        const mData = data.user.metadata as any;
        const { data: newProfile } = await insforge.database
          .from('users')
          .insert([{
            id: data.user.id,
            full_name: mData.name || name,
            email: data.user.email,
            role: mData.role || "citizen"
          }])
          .select()
          .single();
        profile = newProfile;
      }

      if (profile) {
        role = profile.role as any;
        name = profile.full_name || name;
      }
    }
    
    const userObj: User = { id: data?.user?.id, email, role, name };
    setUser(userObj);
    return userObj;
  };

  const signup = async (email: string, password: string, role: "citizen" | "authority", name: string): Promise<{ user: User | null; requireEmailVerification: boolean }> => {
    // Store pending user data in localStorage to persist across verification
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_user_data', JSON.stringify({ role, name }));
    }

    const { data, error } = await insforge.auth.signUp({ 
      email, 
      password, 
      metadata: { name, role }
    });
    
    if (error) {
      console.error('Signup error:', error);
      throw error;
    }

    const requireEmailVerification = !!data?.requireEmailVerification;
    
    return { 
      user: data?.user ? {
        id: data.user.id,
        email: data.user.email,
        name: name,
        role: role
      } : null, 
      requireEmailVerification 
    };
  };

  const verifyEmail = async (email: string, otp: string): Promise<User> => {
    console.log('Verifying email:', email, 'with code:', otp);
    const { data, error } = await insforge.auth.verifyEmail({ email, otp });
    
    if (error) {
      console.error('Email verification error:', error);
      throw error;
    }

    if (!data?.user) throw new Error("Verification failed: No user data returned");

    // Retrieve pending role/name
    let role: "citizen" | "authority" = "citizen";
    let name = data.user.profile?.name || data.user.email.split('@')[0];

    if (typeof window !== 'undefined') {
      const pendingData = localStorage.getItem('pending_user_data');
      if (pendingData) {
        try {
          const parsed = JSON.parse(pendingData);
          role = parsed.role || "citizen";
          name = parsed.name || name;
          // Clear it after use
          localStorage.removeItem('pending_user_data');
        } catch (e) {
          console.error('Error parsing pending user data:', e);
        }
      }
    }

    const userObj: User = {
      id: data.user.id,
      email: data.user.email,
      name: name,
      role: role as any
    };

    // Update profile in 'users' table after successful verification
    try {
      const { data: profileExists } = await insforge.database
        .from('users')
        .select()
        .eq('id', userObj.id)
        .single();
      
      if (!profileExists) {
        await insforge.database.from('users').insert([{
          id: userObj.id,
          full_name: userObj.name,
          email: userObj.email,
          role: userObj.role
        }]);
      } else {
        await insforge.database.from('users').update({ 
          role: userObj.role, 
          full_name: userObj.name 
        }).eq('id', userObj.id);
      }
    } catch (profileError) {
      console.error('Profile sync error:', profileError);
    }

    setUser(userObj);
    return userObj;
  };

  const resendVerification = async (email: string): Promise<void> => {
    console.log('Resending verification email to:', email);
    const { error } = await insforge.auth.resendVerificationEmail({ email });
    if (error) {
      console.error('Resend error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await insforge.auth.signOut();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setUser(null);
      router.push("/");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, verifyEmail, resendVerification, logout, isLoading, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
