import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";


const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SmartTransitX | AI-Powered Smart City Transit",
  description: "Detect potholes, monitor traffic, and ensure safer roads using AI and real-time data. SmartTransitX is the future of urban mobility.",
  keywords: "smart city, AI transit, pothole detection, traffic monitoring, real-time data, road safety",
};

import { AuthProvider } from "@/context/AuthContext";
import { RealtimeProvider } from "@/context/RealtimeContext";
import { LocationProvider } from "@/context/LocationContext";
import { ToastProvider } from "@/components/ui/Toast";
import NavigationControls from "@/components/NavigationControls";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} antialiased relative`} suppressHydrationWarning>
        <AuthProvider>
          <LocationProvider>
            <ToastProvider>
              <RealtimeProvider>
                <NavigationControls />
                {children}
              </RealtimeProvider>
            </ToastProvider>
          </LocationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

