'use client'

import { motion } from 'framer-motion'
import { Shield, Zap, Smartphone, TrendingUp, Lock, Globe } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export function Features() {
  const { t } = useTranslation()

  const features = [
    {
      icon: Shield,
      title: t('Bank-Level Security'),
      description: t('Multi-signature wallets, cold storage, and advanced encryption protect your assets 24/7.'),
      color: 'from-green-400 to-emerald-600'
    },
    {
      icon: Zap,
      title: t('Lightning Fast'),
      description: t('Execute trades in milliseconds with our high-performance matching engine.'),
      color: 'from-yellow-400 to-orange-600'
    },
    {
      icon: Smartphone,
      title: t('Professional Trading'),
      description: t('Real-time charts and market insights with professional trading tools.'),
      color: 'from-blue-400 to-purple-600'
    },
    {
      icon: TrendingUp,
      title: t('Advanced Analytics'),
      description: t('Deep market analysis and real-time insights for informed trading decisions.'),
      color: 'from-purple-400 to-pink-600'
    },
    {
      icon: Lock,
      title: t('DeFi Integration'),
      description: t('Access decentralized finance protocols directly from our platform.'),
      color: 'from-indigo-400 to-blue-600'
    },
    {
      icon: Globe,
      title: t('Global Access'),
      description: t('Trade 24/7 with multi-language and multi-currency support.'),
      color: 'from-teal-400 to-cyan-600'
    }
  ]
  return (
    <section className="py-24 bg-gradient-to-b from-slate-900 to-slate-800 relative overflow-hidden">
      {/* Cosmic background elements similar to hero */}
      <div className="absolute inset-0">
        {/* Nebula effects */}
        <motion.div
          className="absolute top-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-purple-500/12 to-indigo-500/10 rounded-full blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear"
          }}
        />
        <motion.div
          className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-gradient-to-r from-indigo-500/10 to-purple-500/8 rounded-full blur-2xl"
          animate={{
            x: [0, -20, 0],
            y: [0, 30, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      </div>
      
      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 font-orbitron tracking-wide">
            {t('Why Choose')} <span className="bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">Subex</span>?
          </h2>
          <p className="text-xl text-slate-200 max-w-3xl mx-auto font-light tracking-wide leading-relaxed"
             style={{
               fontFamily: "'Inter', 'Segoe UI', 'Arial', sans-serif",
               textShadow: '0 0 3px rgba(168, 85, 247, 0.15)',
             }}
          >
            {t('Built for traders who demand the best. Experience the future of cryptocurrency trading.')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              className="group"
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -10 }}
            >
              <div className="relative bg-gradient-to-br from-slate-800/40 to-slate-700/30 backdrop-blur-sm border border-purple-500/40 rounded-2xl p-8 h-full transition-all duration-300 group-hover:border-purple-400/60 group-hover:shadow-xl group-hover:shadow-purple-500/25">
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${feature.color} mb-6 shadow-lg`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                
                <h3 className="text-xl font-semibold text-slate-100 mb-4 group-hover:text-white transition-colors font-medium tracking-wide">
                  {feature.title}
                </h3>
                
                <p className="text-slate-300 leading-relaxed font-light"
                   style={{
                     fontFamily: "'Inter', 'Segoe UI', 'Arial', sans-serif",
                   }}
                >
                  {feature.description}
                </p>

                {/* Enhanced hover effect overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600/15 to-indigo-600/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div
          className="text-center mt-16"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center px-8 py-3 bg-gradient-to-r from-purple-600/40 to-indigo-600/30 border border-purple-400/50 rounded-full text-slate-100 text-lg font-medium shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all duration-300"
               style={{
                 fontFamily: "'Inter', 'Segoe UI', 'Arial', sans-serif",
               }}
          >
            🚀             {t('Start Trading Now')}
          </div>
        </motion.div>
      </div>
    </section>
  )
}