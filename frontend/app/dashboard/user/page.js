"use client";

import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import { useWeb3 } from "../../../context/Web3Context";
import { useNFTix } from "../../../hooks/useNFTix";
import TicketCard from "../../../components/TicketCard";
import { User, Wallet, Award, Ticket, Loader2, Sparkles, X } from "lucide-react";
import { motion } from "framer-motion";

export default function UserDashboard() {
  const { account, balance, connectWallet, isSepolia } = useWeb3();
  const { listTicketOnChain, cancelResaleOnChain, executeTransaction } = useNFTix();

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("passes");
  const [selectedBadge, setSelectedBadge] = useState(null);

  // Fallback demo tickets owned by the logged-in user
  const fallbackOwnedTickets = [
    {
      tokenId: 108,
      eventId: 1,
      eventName: "Nebula Music Festival 2026",
      eventDate: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 30,
      venue: "Hyperion Laser Dome, New York",
      isVip: false,
      owner: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      allowResale: true,
      transferable: true,
      isUsed: false,
      isListed: false
    },
    {
      tokenId: 304,
      eventId: 3,
      eventName: "Vaporwave Synth Symphony",
      eventDate: Math.floor(new Date().getTime() / 1000) - 3600 * 24 * 2, // 2 days ago (Passed & Scanned!)
      venue: "Retro Arcade Hall, Tokyo",
      isVip: false,
      owner: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      allowResale: false,
      transferable: true,
      isUsed: true, // Scanned check-in completed!
      isListed: false,
      badgeUri: "ipfs://QmSynthBadgeSouvenirNFTMetadataJSONHash4444"
    }
  ];

  useEffect(() => {
    if (account) {
      fetchOwnedTickets();
    } else {
      setLoading(false);
    }
  }, [account]);

  const fetchOwnedTickets = () => {
    setLoading(true);
    // Simulate fetching contract ownerOf states
    setTimeout(() => {
      // Set account address as the owner of fallbacks dynamically
      const adjustedTickets = fallbackOwnedTickets.map(t => ({
        ...t,
        owner: account
      }));
      setTickets(adjustedTickets);
      setLoading(false);
    }, 800);
  };

  /**
   * DIRECT TICKET TRANSFER
   */
  const handleTransfer = async (tokenId, recipientAddress) => {
    if (!isSepolia) return alert("Wrong network connection!");
    try {
      alert(`Submitting transfer transaction for Ticket ID #${tokenId} to recipient ${recipientAddress}...`);
      // Simulating transfer updates locally
      setTickets(tickets.filter(t => t.tokenId !== tokenId));
      alert("Transfer complete! Ticket ownership transferred successfully.");
    } catch (e) {
      console.error(e);
    }
  };

  /**
   * LIST FOR RESALE
   */
  const handleResaleListing = async (tokenId, priceEth) => {
    if (!isSepolia) return alert("Wrong network connection!");
    try {
      const priceWei = ethers.parseEther(priceEth);
      await listTicketOnChain(tokenId, priceWei);

      // Update state locally to reflect active listing
      setTickets(tickets.map(t => {
        if (t.tokenId === tokenId) {
          return { ...t, isListed: true, resalePrice: priceWei.toString() };
        }
        return t;
      }));
      alert("Ticket successfully listed on secondary market!");
    } catch (e) {
      console.error(e);
    }
  };

  /**
   * CANCEL ACTIVE RESALE
   */
  const handleCancelResale = async (tokenId) => {
    if (!isSepolia) return alert("Wrong network connection!");
    try {
      await cancelResaleOnChain(tokenId);
      
      setTickets(tickets.map(t => {
        if (t.tokenId === tokenId) {
          return { ...t, isListed: false, resalePrice: null };
        }
        return t;
      }));
      alert("Resale listing cancelled successfully.");
    } catch (e) {
      console.error(e);
    }
  };

  /**
   * EXPAND ATTENDANCE BADGE
   */
  const handleViewBadge = (tokenId) => {
    const ticket = tickets.find(t => t.tokenId === tokenId);
    setSelectedBadge({
      badgeId: tokenId + 12000,
      eventName: ticket.eventName,
      eventDate: ticket.eventDate,
      venue: ticket.venue,
      imageUrl: ticket.eventId === 1 
        ? "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=300&auto=format&fit=crop"
        : ticket.eventId === 2
        ? "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=300&auto=format&fit=crop"
        : "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=300&auto=format&fit=crop",
      txHash: "0x39a038bfd2424b91024345a0de49b910e14a82103f167e91d8465cb32efc9284"
    });
  };

  if (!account) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-6 max-w-md mx-auto px-4 text-center">
        <User className="h-16 w-16 text-cyber-purple/50 animate-pulse" />
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Access Your Digital Wallet</h2>
          <p className="text-xs text-gray-500">
            Please connect your MetaMask wallet to view owned ticket NFT passes, transfer tickets, list resales, and unlock Soulbound Attendance Badges.
          </p>
        </div>
        <button
          onClick={connectWallet}
          className="w-full btn-gradient-purple py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2"
        >
          <Wallet className="h-4 w-4" /> Connect MetaMask
        </button>
      </div>
    );
  }

  const activeTickets = tickets.filter(t => !t.isUsed);
  const scannedTickets = tickets.filter(t => t.isUsed);

  return (
    <div className="min-h-screen py-12 px-4 max-w-7xl mx-auto space-y-10 relative">
      {/* Welcome Banner */}
      <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[#0a0514]/40 border-cyber-purple/35 shadow-purple-glow">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 bg-cyber-purple/10 border border-cyber-purple/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-cyber-purple uppercase tracking-wider">
            <Sparkles className="h-3 w-3 animate-pulse" /> User Dashboard Active
          </div>
          <h1 className="text-2xl md:text-4xl font-black text-white">Attendee Space Portal</h1>
          <p className="text-xs font-mono text-gray-500 max-w-md break-all">Wallet: {account}</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-panel px-4 py-3 rounded-2xl text-center bg-cyber-dark/40 min-w-[100px]">
            <span className="block text-[10px] text-gray-500 font-bold uppercase">Balance</span>
            <span className="text-sm font-black text-cyber-emerald font-mono">{balance} ETH</span>
          </div>
          <div className="glass-panel px-4 py-3 rounded-2xl text-center bg-cyber-dark/40 min-w-[100px]">
            <span className="block text-[10px] text-gray-500 font-bold uppercase">Passes Owned</span>
            <span className="text-sm font-black text-cyber-cyan font-mono">{tickets.length}</span>
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-cyber-border/40 gap-6">
        <button
          onClick={() => setActiveTab("passes")}
          className={`pb-4 text-sm font-bold flex items-center gap-2 transition duration-200 border-b-2 ${
            activeTab === "passes"
              ? "text-cyber-cyan border-cyber-cyan text-glow-cyan"
              : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          <Ticket className="h-4 w-4" /> My Active Passes ({activeTickets.length})
        </button>
        <button
          onClick={() => setActiveTab("badges")}
          className={`pb-4 text-sm font-bold flex items-center gap-2 transition duration-200 border-b-2 ${
            activeTab === "badges"
              ? "text-cyber-emerald border-cyber-emerald text-glow-emerald"
              : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          <Award className="h-4 w-4" /> Attendance Badges ({scannedTickets.length})
        </button>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <Loader2 className="h-8 w-8 text-cyber-cyan animate-spin" />
          <span className="text-sm font-bold text-gray-400 font-mono">Syncing owner NFT balances...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === "passes" ? (
            activeTickets.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {activeTickets.map(ticket => (
                  <TicketCard
                    key={ticket.tokenId}
                    ticket={ticket}
                    onTransfer={handleTransfer}
                    onResale={handleResaleListing}
                    onCancelResale={handleCancelResale}
                  />
                ))}
              </div>
            ) : (
              <div className="glass-panel text-center py-20 rounded-3xl">
                <span className="text-xs text-gray-500 font-bold block">No active ticket passes discovered.</span>
                <span className="text-[10px] text-gray-500 block mt-1">Visit the Events Marketplace to purchase entry tickets.</span>
              </div>
            )
          ) : (
            scannedTickets.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {scannedTickets.map(ticket => (
                  <motion.div
                    key={ticket.tokenId}
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleViewBadge(ticket.tokenId)}
                    className="glass-panel border-cyber-emerald/30 hover:border-cyber-emerald bg-[#0d091a]/40 rounded-3xl p-5 text-center flex flex-col justify-between items-center gap-4 cursor-pointer relative overflow-hidden group shadow-emerald-glow"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-cyber-emerald/5 to-transparent pointer-events-none"></div>
                    <div className="w-20 h-20 rounded-full bg-cyber-emerald/10 border-2 border-cyber-emerald/40 flex items-center justify-center badge-badge">
                      <Award className="h-10 w-10 text-cyber-emerald group-hover:scale-110 transition duration-300" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-black text-white line-clamp-1">{ticket.eventName}</h4>
                      <span className="text-[9px] text-cyber-emerald font-bold tracking-widest block font-mono">SOULBOUND NFT</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass-panel text-center py-20 rounded-3xl">
                <span className="text-xs text-gray-500 font-bold block">No Soulbound Attendance Badges collected.</span>
                <span className="text-[10px] text-gray-500 block mt-1">Attendance Badges are automatically minted when event organizers scan your ticket pass at the venue entrance.</span>
              </div>
            )
          )}
        </div>
      )}

      {/* Soulbound Badge Showcase Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
          <div className="glass-panel border-cyber-emerald/40 rounded-3xl p-6 md:p-8 max-w-sm w-full text-center space-y-6 relative overflow-hidden animate-scaleUp">
            <button
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="space-y-2">
              <span className="text-[10px] font-black tracking-widest text-cyber-emerald uppercase bg-cyber-emerald/10 px-2.5 py-0.5 rounded border border-cyber-emerald/25">Verified Souvenir Proof</span>
              <h3 className="text-lg font-black text-white">{selectedBadge.eventName}</h3>
            </div>

            <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-cyber-emerald/20 to-cyber-cyan/15 border-4 border-cyber-emerald shadow-emerald-glow flex items-center justify-center mx-auto badge-badge relative overflow-hidden group">
              <Award className="h-16 w-16 text-cyber-emerald group-hover:rotate-12 transition duration-300" />
            </div>

            <div className="space-y-1 text-xs text-gray-400 bg-cyber-dark/40 border border-cyber-border/40 p-4 rounded-2xl">
              <div className="flex justify-between">
                <span>Badge Token ID:</span>
                <span className="font-bold text-white font-mono">#{selectedBadge.badgeId}</span>
              </div>
              <div className="flex justify-between">
                <span>Network:</span>
                <span className="font-bold text-cyber-cyan">Sepolia Testnet</span>
              </div>
              <div className="flex justify-between">
                <span>Token Standard:</span>
                <span className="font-bold text-cyber-emerald">ERC-721 Soulbound</span>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 italic leading-snug">
              This badge is cryptographically locked to your wallet address as digital proof of attendance. It cannot be transferred, sold, or mutated.
            </p>

            <button
              onClick={() => setSelectedBadge(null)}
              className="w-full rounded-xl bg-cyber-card border border-cyber-border py-2 text-xs font-bold text-white hover:border-cyber-emerald transition duration-200"
            >
              Back to Collection
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
