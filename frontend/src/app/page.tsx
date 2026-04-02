'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    }
  }, [user, loading, router]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="glass" style={{ padding: '2rem', textAlign: 'center' }}>
        <h2 className="animate-fade-in">Loading TaskMaster...</h2>
        <div style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Preparing your workspace</div>
      </div>
    </div>
  );
}
