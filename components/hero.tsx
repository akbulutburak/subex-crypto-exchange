'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useTranslation } from '@/hooks/useTranslation'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'

// Function to generate random star positions with different types
const generateStars = (count: number) => {
  const stars = []
  
  for (let i = 0; i < count; i++) {
    const type = Math.random()
    let starData
    
    if (type < 0.7) {
      // Regular small stars
      starData = {
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.8 + 0.2,
        animationDelay: Math.random() * 4,
        type: 'regular'
      }
    } else if (type < 0.9) {
      // Medium bright stars
      starData = {
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1.5,
        opacity: Math.random() * 0.6 + 0.4,
        animationDelay: Math.random() * 3,
        type: 'bright'
      }
    } else {
      // Large distant stars
      starData = {
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 2,
        opacity: Math.random() * 0.4 + 0.3,
        animationDelay: Math.random() * 5,
        type: 'distant'
      }
    }
    
    stars.push(starData)
  }
  
  return stars
}

export function Hero() {
  const [mounted, setMounted] = useState(false)
  const [starsLoaded, setStarsLoaded] = useState(false)
  const [stars, setStars] = useState<Array<{
    id: number, 
    x: number, 
    y: number, 
    size: number, 
    opacity: number,
    animationDelay: number,
    type: string
  }>>([])
  const { t } = useTranslation()
  const containerRef = useRef<HTMLDivElement>(null)

  // Scroll-based animations
  const { scrollY } = useScroll()
  const scaleTransform = useTransform(scrollY, [0, 1000], [1, 0.8])
  const opacityTransform = useTransform(scrollY, [0, 500], [1, 0.7])
  const yTransform = useTransform(scrollY, [0, 1000], [0, -200])

  useEffect(() => {
    setMounted(true)
    // Defer star generation to avoid blocking and show loading longer
    const timer = setTimeout(() => {
      setStars(generateStars(200))
      setStarsLoaded(true)
    }, 3000) // 3 saniye yüklenme ekranı
    return () => clearTimeout(timer)
  }, [])

  if (!mounted) {
    return (
      <section className="min-h-screen bg-slate-900 flex items-center justify-center text-white relative overflow-hidden">
        {/* Static background for immediate visual feedback */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-purple-500/15 to-indigo-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-indigo-500/12 to-purple-500/8 rounded-full blur-3xl"></div>
        </div>

        {/* Static Orbital Ring for Loading State */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-80 h-80 border border-purple-400/30 rounded-full relative shadow-[0_0_50px_rgba(168,85,247,0.1)] animate-spin" style={{ animationDuration: '40s' }}>
            {/* Loading state orbital indicators */}
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-purple-300/60 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.4)] animate-pulse"
                style={{
                  top: '50%',
                  left: '50%',
                  transformOrigin: '0 0',
                  transform: `rotate(${i * 30}deg) translate(160px, -4px)`,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            ))}
          </div>
        </div>
        
        <div className="container mx-auto px-6 text-center relative z-10">
          <h1 className="text-8xl md:text-9xl font-bold mb-8 text-white font-orbitron tracking-wider animate-pulse"
              style={{
                textShadow: '0 0 15px rgba(255, 255, 255, 0.15), 0 0 30px rgba(168, 85, 247, 0.15)',
                filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.1))',
              }}
          >
            SUBEX
          </h1>
          <p className="text-xl text-slate-200 mb-8 animate-pulse">
            {t('Loading Your Trading Experience...')}
          </p>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div ref={containerRef} className="relative">
      <motion.section 
        className="min-h-screen bg-slate-900 flex items-center justify-center text-white relative overflow-hidden"
        role="banner"
        aria-label="Hero section"
        style={{ 
          scale: scaleTransform,
          opacity: opacityTransform,
          y: yTransform 
        }}
      >
        {/* Deep Space Background with Enhanced Nebula */}
        <div className="absolute inset-0">
          {/* Primary nebula clouds */}
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-purple-500/15 to-indigo-500/10 rounded-full blur-3xl"
            animate={{
              x: [0, 50, 0],
              y: [0, -30, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-indigo-500/12 to-purple-500/8 rounded-full blur-3xl"
            animate={{
              x: [0, -40, 0],
              y: [0, 60, 0],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 30,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 w-72 h-72 bg-gradient-to-r from-violet-500/8 to-blue-500/6 rounded-full blur-3xl"
            animate={{
              x: [0, 30, 0],
              y: [0, -40, 0],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          
          {/* Secondary nebula layers for depth */}
          <motion.div
            className="absolute top-3/4 left-1/3 w-64 h-64 bg-purple-400/8 rounded-full blur-2xl"
            animate={{
              x: [0, 20, 0],
              y: [0, -20, 0],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 35,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <motion.div
            className="absolute top-1/6 right-1/3 w-48 h-48 bg-indigo-400/6 rounded-full blur-2xl"
            animate={{
              x: [0, -15, 0],
              y: [0, 25, 0],
              rotate: [360, 0],
            }}
            transition={{
              duration: 28,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </div>

        {/* Enhanced Twinkling Stars Background */}
        {starsLoaded && (
          <div className="absolute inset-0">
            {stars.map((star) => (
              <motion.div
                key={star.id}
                className={`absolute rounded-full ${
                  star.type === 'regular' ? 'bg-white/90' :
                  star.type === 'bright' ? 'bg-purple-200/95' :
                  'bg-indigo-200/80'
                }`}
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  boxShadow: star.type === 'bright' ? '0 0 4px rgba(168, 85, 247, 0.6)' : 'none',
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [star.opacity * 0.3, star.opacity, star.opacity * 0.3],
                  scale: star.type === 'distant' ? [1, 1.1, 1] : [1, 1.2, 1],
                }}
                transition={{
                  duration: star.type === 'distant' ? 4 : 3,
                  repeat: Infinity,
                  delay: star.animationDelay,
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
        )}

        {/* Enhanced Central Orbital Ring */}
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ 
            opacity: 1, 
            scale: 1,
            rotate: 360 
          }}
          transition={{
            opacity: { duration: 1, ease: "easeOut" },
            scale: { duration: 1, ease: "easeOut" },
            rotate: { 
              duration: 40,
              repeat: Infinity,
              ease: "linear" 
            }
          }}
        >
          <div className="w-80 h-80 border border-purple-400/40 rounded-full relative shadow-[0_0_60px_rgba(168,85,247,0.2)]">
            {/* Primary orbital particles */}
            {Array.from({ length: 12 }, (_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-purple-300/90 rounded-full shadow-[0_0_12px_rgba(168,85,247,0.8)]"
                style={{
                  top: '50%',
                  left: '50%',
                  transformOrigin: '0 0',
                  transform: `rotate(${i * 30}deg) translate(160px, -4px)`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0.4, 1, 0.4],
                  scale: [1, 1.3, 1],
                }}
                transition={{
                  opacity: { delay: 0.5 },
                  scale: { delay: 0.5 },
                  duration: 2,
                  repeat: Infinity,
                  delay: 0.5 + (i * 0.2),
                  ease: "easeInOut"
                }}
              />
            ))}
            
            {/* Secondary smaller particles */}
            {Array.from({ length: 8 }, (_, i) => (
              <motion.div
                key={`secondary-${i}`}
                className="absolute w-1 h-1 bg-indigo-300/60 rounded-full"
                style={{
                  top: '50%',
                  left: '50%',
                  transformOrigin: '0 0',
                  transform: `rotate(${i * 45 + 15}deg) translate(140px, -2px)`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0.2, 0.8, 0.2],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  opacity: { delay: 1 },
                  scale: { delay: 1 },
                  duration: 3,
                  repeat: Infinity,
                  delay: 1 + (i * 0.3),
                  ease: "easeInOut"
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.5 }}
          >
            {/* SUBEX Title with Modern Clean Look */}
            <motion.h1 
              className="text-8xl md:text-9xl font-bold mb-8 text-white tracking-wider font-orbitron"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ 
                duration: 2, 
                type: "spring", 
                bounce: 0.3 
              }}
              style={{
                textShadow: '0 0 15px rgba(255, 255, 255, 0.15), 0 0 30px rgba(168, 85, 247, 0.15)',
                filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.1))',
              }}
              aria-label="Subex - Crypto Exchange Platform"
            >
              SUBEX
            </motion.h1>
            
            <motion.p 
              className="text-2xl md:text-3xl mb-6 opacity-90 text-purple-100 font-medium tracking-wide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1.5 }}
              style={{
                fontFamily: "'Inter', 'Segoe UI', 'Arial', sans-serif",
                textShadow: '0 0 5px rgba(168, 85, 247, 0.2)',
              }}
              role="heading"
              aria-level={2}
            >
              {t('Next-Generation')} {t('Crypto Exchange')}
            </motion.p>
            
            <motion.p 
              className="text-lg md:text-xl mb-12 max-w-2xl mx-auto opacity-80 text-purple-200 font-light tracking-wide leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1.5 }}
              style={{
                fontFamily: "'Inter', 'Segoe UI', 'Arial', sans-serif",
                textShadow: '0 0 3px rgba(168, 85, 247, 0.1)',
              }}
            >
              {t('Trade cryptocurrencies with advanced tools, real-time data, and institutional-grade security.')}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2, duration: 1 }}
              className="relative"
            >
              {/* Cosmic button glow background */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-purple-500/15 to-indigo-500/15 rounded-full blur-2xl group-hover:from-purple-400/25 group-hover:to-indigo-400/25 transition-all duration-500"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.2, 0.5, 0.2],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              {/* Secondary deeper glow */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-indigo-600/10 rounded-full blur-3xl"
                animate={{
                  scale: [1.2, 1.4, 1.2],
                  opacity: [0.1, 0.3, 0.1],
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
              
              <Link 
                href="/auth"
                className="relative inline-flex items-center px-12 py-4 text-xl font-medium bg-gradient-to-r from-purple-600/30 to-indigo-600/30 backdrop-blur-xl border border-purple-400/25 rounded-full transition-all duration-500 transform hover:scale-105 hover:bg-gradient-to-r hover:from-purple-500/40 hover:to-indigo-500/40 hover:border-purple-300/40 hover:backdrop-blur-2xl tracking-wide focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-2 focus:ring-offset-transparent group overflow-hidden"
                style={{
                  fontFamily: "'Inter', 'Segoe UI', 'Arial', sans-serif",
                  boxShadow: '0 0 25px rgba(168, 85, 247, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.05), inset 0 -1px 0 rgba(168, 85, 247, 0.1)',
                }}
                aria-label="Get started with Subex crypto exchange"
              >
                {/* Animated background shine effect - more subtle */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
                  animate={{
                    x: ['-100%', '100%']
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    repeatDelay: 4,
                    ease: "easeInOut"
                  }}
                />
                
                {/* Cosmic texture overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400/5 via-transparent to-indigo-400/5 rounded-full" />
                
                {/* Cosmic particles around button - more subtle */}
                {Array.from({ length: 8 }, (_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-0.5 h-0.5 bg-purple-300/40 group-hover:bg-purple-200/60 rounded-full transition-colors duration-300"
                    style={{
                      top: '50%',
                      left: '50%',
                      transformOrigin: '0 0',
                      transform: `rotate(${i * 45}deg) translate(90px, -1px)`,
                    }}
                    animate={{
                      opacity: [0, 0.8, 0],
                      scale: [0.3, 1, 0.3],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      delay: i * 0.4,
                      ease: "easeInOut"
                    }}
                    whileHover={{
                      scale: 1.2,
                      opacity: 1,
                    }}
                  />
                ))}
                
                <span className="relative z-10 text-white/80 group-hover:text-white/95 transition-all duration-300 drop-shadow-sm">
                  {t('Get Started')}
                </span>
                <motion.span
                  className="ml-2 relative z-10 text-white/70 group-hover:text-white/90 transition-all duration-300"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  aria-hidden="true"
                >
                  →
                </motion.span>
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats with Cosmic Theme */}
          <motion.div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.5, duration: 1.5 }}
          >
            <motion.div 
              className="backdrop-blur-sm bg-purple-900/20 border border-purple-500/30 rounded-2xl p-6 shadow-[0_0_15px_#a855f7]/20"
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 0 25px rgba(168, 85, 247, 0.4)'
              }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-3xl font-bold mb-2 text-purple-200">$2.5B+</h3>
              <p className="opacity-80 text-purple-300">{t('24h Volume')}</p>
            </motion.div>
            <motion.div 
              className="backdrop-blur-sm bg-purple-900/20 border border-purple-500/30 rounded-2xl p-6 shadow-[0_0_15px_#a855f7]/20"
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 0 25px rgba(168, 85, 247, 0.4)'
              }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-3xl font-bold mb-2 text-purple-200">500K+</h3>
              <p className="opacity-80 text-purple-300">{t('Active Users')}</p>
            </motion.div>
            <motion.div 
              className="backdrop-blur-sm bg-purple-900/20 border border-purple-500/30 rounded-2xl p-6 shadow-[0_0_15px_#a855f7]/20"
              whileHover={{ 
                scale: 1.05,
                boxShadow: '0 0 25px rgba(168, 85, 247, 0.4)'
              }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="text-3xl font-bold mb-2 text-purple-200">0.01%</h3>
              <p className="opacity-80 text-purple-300">{t('Trading Fee')}</p>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  )
}