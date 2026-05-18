"use client";

import React from "react";
import { useWeb3 } from "../../context/Web3Context";
import { useAuth } from "../../context/AuthContext";
import { Wallet, Ticket, CalendarDays, Loader2 } from "lucide-react";

export default function AuthGateway() {
  const { account, connectWallet, loading } = useWeb3();
  const { login } = useAuth();

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-20 px-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyber-purple/20 rounded-full blur-[120px] pointer-events-none -z-10" />
      
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12 space-y-4">
          <h1 className="text-4xl md:text-6xl font-black text-white">
            Access <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyber-cyan to-cyber-purple">NFTix</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Securely authenticate your identity on the Ethereum blockchain to buy, sell, or host events.
          </p>
        </div>

        {!account ? (
          <div className="flex flex-col items-center justify-center p-12 bg-cyber-card border border-cyber-border rounded-3xl shadow-cyan-glow max-w-md mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyber-cyan to-transparent"></div>
            <div className="w-20 h-20 bg-cyber-dark/50 rounded-full flex items-center justify-center mb-6 border border-cyber-cyan/30">
              <Wallet className="h-10 w-10 text-cyber-cyan" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Connect Wallet</h2>
            <p className="text-gray-400 text-center text-sm mb-8">
              You need a Web3 wallet like MetaMask to create an account and authenticate.
            </p>
            <button
              onClick={connectWallet}
              disabled={loading}
              className="w-full bg-cyber-cyan hover:bg-cyber-cyan/90 text-black font-bold py-4 px-6 rounded-xl transition duration-300 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,204,0.3)] hover:shadow-[0_0_30px_rgba(0,255,204,0.5)]"
            >
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Authenticate via MetaMask"}
            </button>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/30 rounded-full text-green-400 text-sm font-mono mb-8">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                Wallet Connected: {account.slice(0, 6)}...{account.slice(-4)}
              </div>
              <h2 className="text-3xl font-bold text-white">Choose Your Role</h2>
              <p className="text-gray-400 mt-2">Complete your account registration by selecting an identity below.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {/* Attendee Card */}
              <button 
                onClick={() => login('user')}
                className="group relative p-8 bg-cyber-dark/80 border border-cyber-border hover:border-cyber-cyan rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-cyan-glow text-left flex flex-col items-center text-center cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-cyber-cyan/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-24 h-24 bg-cyber-card rounded-2xl flex items-center justify-center mb-6 shadow-inner relative z-10 group-hover:scale-110 transition-transform duration-500 border border-cyber-border group-hover:border-cyber-cyan/50">
                  <Ticket className="h-12 w-12 text-cyber-cyan" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 relative z-10">I am an Attendee</h3>
                <p className="text-gray-400 text-sm relative z-10">
                  Create a user account to browse global events, securely purchase NFT passes, and access your verified digital tickets.
                </p>
              </button>

              {/* Organizer Card */}
              <button 
                onClick={() => login('organizer')}
                className="group relative p-8 bg-cyber-dark/80 border border-cyber-border hover:border-cyber-purple rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-purple-glow text-left flex flex-col items-center text-center cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-bl from-cyber-purple/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="w-24 h-24 bg-cyber-card rounded-2xl flex items-center justify-center mb-6 shadow-inner relative z-10 group-hover:scale-110 transition-transform duration-500 border border-cyber-border group-hover:border-cyber-purple/50">
                  <CalendarDays className="h-12 w-12 text-cyber-purple" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 relative z-10">I am an Organizer</h3>
                <p className="text-gray-400 text-sm relative z-10">
                  Create a creator account to deploy tamper-proof smart contracts, host global events, and manage ticket sales.
                </p>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
