"use client";

import React from "react";
import Link from "next/link";
import { Github, Twitter, Cpu, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-cyber-border bg-[#03000ae6] py-12 relative overflow-hidden grid-bg">
      <div className="absolute inset-0 bg-gradient-to-t from-cyber-purple/5 to-transparent pointer-events-none"></div>
      
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 col-span-1 md:col-span-2">
            <span className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan to-cyber-purple text-glow-cyan">
              NFTix
            </span>
            <p className="text-sm text-gray-400 max-w-sm">
              The next-generation decentralized event ticketing platform. We combine ERC-721 smart contracts, IPFS storage, and cryptographic signatures to eradicate scalping, fraud, and duplicate ticket distribution.
            </p>
            <div className="flex gap-4 pt-2">
              <Link href="#" className="text-gray-500 hover:text-cyber-cyan transition duration-200"><Twitter className="h-5 w-5" /></Link>
              <Link href="#" className="text-gray-500 hover:text-cyber-purple transition duration-200"><Github className="h-5 w-5" /></Link>
              <Link href="#" className="text-gray-500 hover:text-cyber-emerald transition duration-200"><Globe className="h-5 w-5" /></Link>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-cyber-cyan" /> Platform
            </h4>
            <ul className="space-y-2">
              <li><Link href="/events" className="text-sm text-gray-400 hover:text-cyber-cyan transition">Browse Events</Link></li>
              <li><Link href="/marketplace" className="text-sm text-gray-400 hover:text-cyber-cyan transition">Secondary Resale</Link></li>
              <li><Link href="/dashboard/user" className="text-sm text-gray-400 hover:text-cyber-cyan transition">User Dashboard</Link></li>
              <li><Link href="/scanner" className="text-sm text-gray-400 hover:text-cyber-cyan transition">QR Entrance Scanner</Link></li>
            </ul>
          </div>

          {/* Information Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-sm text-gray-400 hover:text-cyber-purple transition">About NFTix</Link></li>
              <li><Link href="/contact" className="text-sm text-gray-400 hover:text-cyber-purple transition">Contact Support</Link></li>
              <li><span className="text-xs text-cyber-emerald bg-cyber-emerald/10 border border-cyber-emerald/20 px-2 py-0.5 rounded font-mono">Sepolia Testnet Active</span></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-cyber-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} NFTix Platform. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:underline">Privacy Policy</Link>
            <Link href="#" className="hover:underline">Terms of Service</Link>
            <Link href="#" className="hover:underline">Smart Contract Audits</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
