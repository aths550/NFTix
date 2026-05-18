"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Ticket, ShieldCheck, Zap, Award, Sparkles, TrendingUp, Users2 } from "lucide-react";

export default function Home() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center grid-bg">
      {/* Background Neon Radial Glows */}
      <div className="absolute top-1/4 left-1/4 h-[350px] w-[350px] rounded-full bg-cyber-purple/10 blur-[120px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 h-[350px] w-[350px] rounded-full bg-cyber-cyan/10 blur-[120px] pointer-events-none animate-pulse-slow"></div>

      {/* Hero Section */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-20 pb-16 text-center space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyber-purple/10 border border-cyber-purple/35 text-[11px] font-bold text-cyber-purple uppercase tracking-wider mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Next-Gen Decentralized Booking
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none text-white max-w-4xl mx-auto">
            Decentralizing Ticket Sales.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan via-[#4facfe] to-cyber-purple text-glow-cyan">
              Eradicating Scalping.
            </span>
          </h1>
          
          <p className="text-sm sm:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed pt-2">
            NFTix is a secure, blockchain-based event ticketing application. We issue tickets as ERC-721 NFTs with embedded anti-scalping markup price caps, untamperable QR codes, and digital Soulbound Attendance Badges.
          </p>
        </motion.div>

        {/* Call to Actions */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4"
        >
          <Link href="/events" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto btn-gradient px-8 py-3.5 rounded-2xl text-sm font-black text-white flex items-center justify-center gap-2">
              <Ticket className="h-4 w-4" /> Browse Live Events
            </button>
          </Link>
          
          <Link href="/dashboard/organizer" className="w-full sm:w-auto">
            <button className="w-full sm:w-auto bg-[#0a0514]/40 hover:bg-cyber-card border border-cyber-border hover:border-cyber-purple px-8 py-3.5 rounded-2xl text-sm font-black text-white flex items-center justify-center gap-2 hover:shadow-purple-glow transition duration-300">
              Create Event Profile
            </button>
          </Link>
        </motion.div>

        {/* Trust Badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="pt-12 grid grid-cols-3 gap-4 max-w-2xl mx-auto text-center"
        >
          <div className="glass-panel p-4 rounded-2xl">
            <span className="block text-2xl font-black text-cyber-cyan font-mono">100%</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Fake Ticket Protection</span>
          </div>
          <div className="glass-panel p-4 rounded-2xl">
            <span className="block text-2xl font-black text-cyber-purple font-mono">110% - 120%</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Anti-Scalp Price Cap</span>
          </div>
          <div className="glass-panel p-4 rounded-2xl">
            <span className="block text-2xl font-black text-cyber-emerald font-mono">0.00s</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Double-Entry Scans</span>
          </div>
        </motion.div>
      </div>

      {/* Feature section */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 py-20 border-t border-cyber-border/40 bg-cyber-dark/30">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl font-extrabold text-white">Advanced Web3 Architecture</h2>
          <p className="text-xs text-gray-500 uppercase tracking-widest font-black">Our Ticket Validation Protocols</p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {/* Card 1 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 rounded-3xl space-y-4 flex flex-col justify-between hover:border-cyber-cyan/30 transition duration-300">
            <div className="w-12 h-12 bg-cyber-cyan/10 border border-cyber-cyan/35 rounded-2xl flex items-center justify-center shadow-cyan-glow">
              <ShieldCheck className="h-6 w-6 text-cyber-cyan" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Cryptographic QR Scanner</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Tickets display dynamic QR passes carrying cryptographic signatures signed by the platform. Viewport scanning recovers the signer, verifying ownership instantly and fully preventing duplicate ticket entry.
              </p>
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 rounded-3xl space-y-4 flex flex-col justify-between hover:border-cyber-purple/30 transition duration-300">
            <div className="w-12 h-12 bg-cyber-purple/10 border border-cyber-purple/35 rounded-2xl flex items-center justify-center shadow-purple-glow">
              <Zap className="h-6 w-6 text-cyber-purple" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Resale Price Controls</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Every event smart contract governs ticket pricing. Listings made on our secondary marketplace strictly lock markups (e.g. max 120% of original price), locking out predatory scalping and black-market gouging.
              </p>
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div variants={itemVariants} className="glass-panel p-8 rounded-3xl space-y-4 flex flex-col justify-between hover:border-cyber-emerald/30 transition duration-300">
            <div className="w-12 h-12 bg-cyber-emerald/10 border border-cyber-emerald/35 rounded-2xl flex items-center justify-center shadow-emerald-glow">
              <Award className="h-6 w-6 text-cyber-emerald" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">Soulbound Entry Badges</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Once scanned at the venue door, the ticket smart contract triggers the auto-minting of a unique Soulbound NFT Attendance Badge to your wallet—acting as a permanent cryptographic memory souvenir!
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Dynamic Statistics Section */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 pb-24 grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4 bg-[#0a0514]/30 border border-cyber-border">
          <div className="p-3 bg-cyber-cyan/15 rounded-2xl text-cyber-cyan"><Ticket className="h-6 w-6" /></div>
          <div>
            <div className="text-xl font-black text-white font-mono">14,242</div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Tickets Minted</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4 bg-[#0a0514]/30 border border-cyber-border">
          <div className="p-3 bg-cyber-purple/15 rounded-2xl text-cyber-purple"><TrendingUp className="h-6 w-6" /></div>
          <div>
            <div className="text-xl font-black text-white font-mono">312.45 ETH</div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Marketplace Volume</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4 bg-[#0a0514]/30 border border-cyber-border">
          <div className="p-3 bg-cyber-emerald/15 rounded-2xl text-cyber-emerald"><ShieldCheck className="h-6 w-6" /></div>
          <div>
            <div className="text-xl font-black text-white font-mono">100%</div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Verified Scans</div>
          </div>
        </div>
        <div className="glass-panel p-6 rounded-3xl flex items-center gap-4 bg-[#0a0514]/30 border border-cyber-border">
          <div className="p-3 bg-[#ff007a]/15 rounded-2xl text-cyber-pink"><Users2 className="h-6 w-6" /></div>
          <div>
            <div className="text-xl font-black text-white font-mono">2,850+</div>
            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Active Wallet Owners</div>
          </div>
        </div>
      </div>
    </div>
  );
}
