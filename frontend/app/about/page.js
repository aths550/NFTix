"use client";

import React from "react";
import { ShieldCheck, Award, Zap, HeartHandshake, Eye } from "lucide-react";
import { motion } from "framer-motion";

export default function AboutPage() {
  return (
    <div className="min-h-screen py-16 px-4 max-w-5xl mx-auto space-y-12 relative grid-bg">
      <div className="absolute top-1/4 left-1/3 h-[250px] w-[250px] rounded-full bg-cyber-purple/5 blur-[100px] pointer-events-none"></div>

      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-black text-white">Our Mission & Web3 Vision</h1>
        <p className="text-sm text-gray-400">
          We believe event ticketing belongs to organizers and fans, not centralized monopoly brokers or black-market scalping networks.
        </p>
      </div>

      {/* Visual columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-6">
        <div className="space-y-6">
          <h2 className="text-2xl font-extrabold text-white">Eradicating Predatory Intermediaries</h2>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Legacy ticketing platforms charge exorbitant checkout fees while failing to prevent massive scalping bots from sweeping ticket supplies and reselling them at 500% markup prices. Fans are gouged, and organizers receive zero benefit from secondary markups.
          </p>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            <strong>NFTix</strong> rewrites this system on-chain. By coding ticket assets as ERC-721 smart contract tokens on Ethereum Sepolia, event organizers assert full control over resale price caps and direct transfer limitations. Predatory scalping is locked out of the code itself.
          </p>
        </div>
        
        {/* Hologram mockup container */}
        <div className="glass-panel p-8 rounded-3xl bg-[#0a0514]/30 border-cyber-cyan/30 shadow-cyan-glow relative overflow-hidden flex flex-col justify-center items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-cyber-cyan/15 border border-cyber-cyan/35 flex items-center justify-center text-cyber-cyan shadow-cyan-glow">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-black text-cyber-cyan uppercase tracking-widest block font-mono">Platform Security Status</span>
            <h3 className="text-lg font-bold text-white">Zero Vulnerability Infrastructure</h3>
            <p className="text-xs text-gray-500 max-w-xs">
              Every single ticket carries a cryptographic backend signature that scanner gates verify instantly, blocking screen recordings, duplicates, and forged passes.
            </p>
          </div>
        </div>
      </div>

      {/* Grid Features */}
      <div className="space-y-6 pt-12">
        <h2 className="text-2xl font-extrabold text-white text-center">Core Pillars of NFTix</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="glass-panel p-6 rounded-2xl bg-cyber-card/30 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyber-purple/10 border border-cyber-purple/35 flex items-center justify-center text-cyber-purple"><Zap className="h-5 w-5" /></div>
            <h3 className="text-sm font-bold text-white">Anti-Scalp Pricing</h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">Smart contracts restrict secondary listings to hardcoded price ceilings (e.g. maximum 110% markup) enforcing true price fairness.</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl bg-cyber-card/30 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyber-emerald/10 border border-cyber-emerald/35 flex items-center justify-center text-cyber-emerald"><Award className="h-5 w-5" /></div>
            <h3 className="text-sm font-bold text-white">Digital Memory Collectibles</h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">Once checked in, ticket passes unlock an un-transferable Soulbound Attendance Badge NFT representing attendance proof.</p>
          </div>

          <div className="glass-panel p-6 rounded-2xl bg-cyber-card/30 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyber-cyan/10 border border-cyber-cyan/35 flex items-center justify-center text-cyber-cyan"><Eye className="h-5 w-5" /></div>
            <h3 className="text-sm font-bold text-white">100% Secondary Royalty</h3>
            <p className="text-[11px] text-gray-400 leading-relaxed">Organizers earn a guaranteed 5% royalty fee from every peer-to-peer resale transaction written on the smart contract.</p>
          </div>

        </div>
      </div>
    </div>
  );
}
