'use client'
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const Page = () => {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {

    if (loading) return;

    if (!user) {

        router.push('/login');
 
    } else {
        router.push('/dashboard')
    }
  }, [user, loading, router]);  

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  );
}

export default Page;
