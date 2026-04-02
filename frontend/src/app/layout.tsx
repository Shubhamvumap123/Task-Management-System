import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "TaskMaster Pro",
  description: "A premium task management experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {children}
          </div>
          <Toaster 
            position="top-right" 
            toastOptions={{
              style: {
                background: 'rgba(30, 41, 59, 0.95)',
                backdropFilter: 'blur(10px)',
                color: '#f8fafc',
                border: '1px solid rgba(255,255,255,0.1)',
                minWidth: '250px'
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              }
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
