'use client';

import { useEffect, useState } from 'react';

export const AnimatedBot = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate random particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2
    }));
    setParticles(newParticles);

    const handleMouseMove = (e) => {
      const container = document.getElementById('bot-container');
      if (container) {
        const rect = container.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) / 15;
        const y = (e.clientY - rect.top - rect.height / 2) / 15;
        setMousePos({ x, y });
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div 
      id="bot-container"
      className="relative w-40 h-40 mx-auto mb-8"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      {/* Background animated gradient */}
      <div className="absolute -inset-8 bg-gradient-to-r from-purple-600 via-pink-500 to-orange-500 rounded-full blur-3xl opacity-40 animate-gradient-shift"></div>
      

      
      {/* Middle rotating ring (opposite) */}
      <div className="absolute -inset-2 animate-spin-reverse opacity-60">
        <div className="w-full h-full rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 p-1">
          <div className="w-full h-full rounded-full bg-gray-900"></div>
        </div>
      </div>
      
      {/* Main 3D bot sphere */}
      <div 
        className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-600 via-purple-700 to-pink-600 shadow-2xl transition-all duration-300 ease-out overflow-hidden"
        style={{
          transform: `perspective(1000px) rotateX(${mousePos.y}deg) rotateY(${mousePos.x}deg) ${isHovering ? 'scale(1.15)' : 'scale(1)'}`,
          boxShadow: isHovering 
            ? '0 25px 50px -12px rgba(168, 85, 247, 0.8), 0 0 80px rgba(168, 85, 247, 0.6)' 
            : '0 20px 40px -10px rgba(168, 85, 247, 0.5)'
        }}
      >
        {/* Glossy shine effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent rounded-full"></div>
        
        {/* Animated light sweep */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-light-sweep"></div>
        
        {/* Inner glow pulse */}
        <div className="absolute inset-4 rounded-full bg-gradient-to-br from-white/10 to-transparent animate-pulse"></div>
        
        {/* Bot face container */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            {/* Animated eyes with better design */}
            <div className="flex gap-4 mb-3 items-center justify-center">
              {/* Left eye */}
              <div className="relative">
                <div className={`w-5 h-5 bg-white rounded-full shadow-lg transition-all duration-300 ${isHovering ? 'animate-eye-blink' : ''}`}>
                  <div className="absolute top-1 left-1 w-2 h-2 bg-purple-900 rounded-full animate-eye-look"></div>
                </div>
                <div className="absolute -inset-1 bg-white/20 rounded-full blur-sm"></div>
              </div>
              
              {/* Right eye */}
              <div className="relative">
                <div className={`w-5 h-5 bg-white rounded-full shadow-lg transition-all duration-300 ${isHovering ? 'animate-eye-blink' : ''}`}>
                  <div className="absolute top-1 left-1 w-2 h-2 bg-purple-900 rounded-full animate-eye-look"></div>
                </div>
                <div className="absolute -inset-1 bg-white/20 rounded-full blur-sm"></div>
              </div>
            </div>
            
            {/* Animated smile with gradient */}
            <div className="relative">
              <div className={`w-12 h-6 border-3 border-white rounded-b-full mx-auto transition-all duration-300 ${isHovering ? 'border-pink-200 h-7' : ''}`}></div>
              <div className="absolute -inset-1 border-2 border-white/30 rounded-b-full blur-sm"></div>
            </div>
          </div>
        </div>
        
        {/* Top highlight shine */}
        <div className="absolute top-4 left-6 w-8 h-8 bg-white/50 rounded-full blur-md"></div>
        <div className="absolute top-6 left-8 w-4 h-4 bg-white/70 rounded-full blur-sm"></div>
      </div>
      
      {/* Floating energy particles with trails */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute rounded-full bg-gradient-to-r from-purple-400 to-pink-400 blur-sm"
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            top: `${particle.y}%`,
            left: `${particle.x}%`,
            animation: `float-random ${particle.duration}s ease-in-out infinite`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}
      
      {/* Orbiting energy balls */}
      <div className="absolute inset-0 animate-orbit">
        <div className="absolute top-0 left-1/2 w-3 h-3 -ml-1.5 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-full shadow-lg shadow-cyan-500/50"></div>
      </div>
      <div className="absolute inset-0 animate-orbit-reverse">
        <div className="absolute bottom-0 left-1/2 w-3 h-3 -ml-1.5 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full shadow-lg shadow-orange-500/50"></div>
      </div>
      
      {/* Pulsing glow rings */}
      <div className="absolute -inset-6 rounded-full border border-purple-500/30 animate-ping-slow"></div>
      <div className="absolute -inset-8 rounded-full border border-pink-500/20 animate-ping-slower"></div>
    </div>
  );
};
