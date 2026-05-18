"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWeb3 } from "../context/Web3Context";
import { Wallet, LogOut, Menu, X, Radio } from "lucide-react";

export default function Navbar() {
  const { account, balance, isSepolia, connectWallet, disconnectWallet, switchToSepolia } = useWeb3();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Events", href: "/events" },
    { name: "Secondary Resale", href: "/marketplace" },
    { name: "My Tickets", href: "/dashboard/user" },
    { name: "Organizer Panel", href: "/dashboard/organizer" },
    { name: "Scan Entry", href: "/scanner" }
  ];

  const isActive = (path) => pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-cyber-border bg-[#03000ad9] backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan to-cyber-purple text-glow-cyan">
                NFTix
              </span>
              <span className="rounded-full bg-cyber-purple/20 px-2 py-0.5 text-[10px] font-bold text-cyber-purple border border-cyber-purple/30 flex items-center gap-1">
                <Radio className="h-2.5 w-2.5 animate-pulse text-cyber-purple" /> Web3
              </span>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-all duration-300 ${
                  isActive(link.href)
                    ? "text-cyber-cyan text-glow-cyan"
                    : "text-gray-400 hover:text-gray-200"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Wallet Actions */}
          <div className="hidden md:flex items-center gap-3">
            {account && !isSepolia && (
              <button
                onClick={switchToSepolia}
                className="rounded-lg bg-red-950/40 border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-900/50 transition duration-300 animate-pulse"
              >
                Switch to Sepolia
              </button>
            )}

            {account ? (
              <div className="flex items-center gap-3 rounded-xl bg-cyber-card border border-cyber-border px-3 py-1">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] text-gray-500 font-medium">Balance</span>
                  <span className="text-xs font-bold text-cyber-emerald">{balance} ETH</span>
                </div>
                <div className="h-8 w-[1px] bg-cyber-border"></div>
                <div className="flex items-center gap-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400 font-bold">Connected</span>
                    <span className="text-xs font-mono text-gray-300">
                      {account.substring(0, 6)}...{account.substring(account.length - 4)}
                    </span>
                  </div>
                  <button
                    onClick={disconnectWallet}
                    className="p-1 text-gray-500 hover:text-cyber-pink transition duration-200"
                    title="Disconnect Wallet"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="btn-gradient-purple flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white"
              >
                <Wallet className="h-4 w-4" /> Connect Wallet
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-400 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-cyber-border bg-[#03000af4] px-2 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block rounded-lg px-3 py-2 text-base font-medium ${
                isActive(link.href)
                  ? "bg-cyber-purple/10 text-cyber-cyan border-l-2 border-cyber-cyan"
                  : "text-gray-400 hover:bg-cyber-card hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          ))}
          
          <div className="pt-4 border-t border-cyber-border space-y-3 px-3">
            {account && !isSepolia && (
              <button
                onClick={() => {
                  switchToSepolia();
                  setMobileMenuOpen(false);
                }}
                className="w-full rounded-lg bg-red-950/40 border border-red-500/30 py-2.5 text-center text-sm font-semibold text-red-400"
              >
                Switch to Sepolia
              </button>
            )}

            {account ? (
              <div className="flex flex-col gap-2 rounded-xl bg-cyber-card border border-cyber-border p-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-bold">Address</span>
                  <span className="text-xs font-mono text-gray-300">
                    {account.substring(0, 8)}...{account.substring(account.length - 6)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-bold">Balance</span>
                  <span className="text-xs font-bold text-cyber-emerald">{balance} ETH</span>
                </div>
                <button
                  onClick={() => {
                    disconnectWallet();
                    setMobileMenuOpen(false);
                  }}
                  className="mt-2 w-full flex items-center justify-center gap-2 rounded-lg bg-red-950/20 border border-red-900/30 py-2 text-xs font-bold text-cyber-pink hover:bg-red-900/40"
                >
                  <LogOut className="h-3.5 w-3.5" /> Disconnect Wallet
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  connectWallet();
                  setMobileMenuOpen(false);
                }}
                className="w-full btn-gradient-purple flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white"
              >
                <Wallet className="h-4 w-4" /> Connect Wallet
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
