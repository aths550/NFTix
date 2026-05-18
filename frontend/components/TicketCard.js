"use client";

import React, { useState, useEffect } from "react";
import { QrCode, ArrowRight, DollarSign, Calendar, MapPin, Award, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import { ethers } from "ethers";

export default function TicketCard({ 
  ticket, 
  onTransfer, 
  onResale, 
  onCancelResale, 
  onViewBadge, 
  isMarketplace = false, 
  onBuyResale 
}) {
  const [showQrModal, setShowQrModal] = useState(false);
  const [transferAddress, setTransferAddress] = useState("");
  const [transferOpen, setTransferOpen] = useState(false);
  const [resalePrice, setResalePrice] = useState("");
  const [resaleOpen, setResaleOpen] = useState(false);
  const [origin, setOrigin] = useState("http://localhost:3000");

  useEffect(() => {
    const fetchTunnelUrl = async () => {
      try {
        const res = await fetch("/api/tickets/tunnel-url");
        const data = await res.json();
        if (data && data.tunnelUrl) {
          setOrigin(data.tunnelUrl);
        } else if (typeof window !== "undefined") {
          setOrigin(window.location.origin);
        }
      } catch (err) {
        console.warn("Failed to fetch tunnel URL, using browser location fallback:", err);
        if (typeof window !== "undefined") {
          setOrigin(window.location.origin);
        }
      }
    };
    fetchTunnelUrl();
  }, []);

  const isVip = ticket.isVip;
  const isUsed = ticket.isUsed;

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  const handleTransferSubmit = (e) => {
    e.preventDefault();
    if (!transferAddress) return;
    onTransfer(ticket.tokenId, transferAddress);
    setTransferOpen(false);
  };

  const handleResaleSubmit = (e) => {
    e.preventDefault();
    if (!resalePrice) return;
    onResale(ticket.tokenId, resalePrice);
    setResaleOpen(false);
  };

  // Generate clean, high-contrast QR Code parameters that links directly to phone-friendly verification page
  const targetUrl = `${origin}/verify?tokenId=${ticket.tokenId}&owner=${ticket.owner}&eventId=${ticket.eventId}&isVip=${ticket.isVip ? "1" : "0"}&sig=${ticket.backendSignature || "0xMockSignatureForVerificationPurposeOnly"}`;

  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(targetUrl)}`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`glass-panel rounded-3xl overflow-hidden relative flex flex-col md:flex-row bg-[#0d091a]/85 ${
        isVip 
          ? "border-amber-500/30 hover:border-amber-500/50 shadow-purple-glow" 
          : "border-cyber-cyan/35 hover:border-cyber-cyan/60 shadow-cyan-glow"
      }`}
    >
      {/* Visual Accent Layer */}
      {isVip && (
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-purple-600 to-pink-500"></div>
      )}

      {/* Ticket Pass Stub Left Side */}
      <div className="p-6 md:p-8 flex flex-col justify-between flex-grow gap-6 relative md:border-r md:border-dashed md:border-cyber-border">
        {/* Ticket Header */}
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                isVip 
                  ? "bg-amber-400/25 text-amber-300 border border-amber-500/30" 
                  : "bg-cyber-cyan/25 text-cyber-cyan border border-cyber-cyan/30"
              }`}>
                {isVip ? "VIP Tier Pass" : "General Entry"}
              </span>
              {isUsed && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-cyber-emerald/25 text-cyber-emerald border border-cyber-emerald/30 flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> Scanned
                </span>
              )}
            </div>
            <h3 className="text-xl font-black text-white pt-1">{ticket.eventName}</h3>
          </div>
          <span className="text-xs font-mono font-bold text-gray-500">ID: #{ticket.tokenId}</span>
        </div>

        {/* Location & Time details */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Date</span>
            <div className="flex items-center gap-1.5 text-xs text-gray-200">
              <Calendar className="h-3.5 w-3.5 text-cyber-purple" />
              <span>{formatDate(ticket.eventDate)}</span>
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Venue</span>
            <div className="flex items-center gap-1.5 text-xs text-gray-200">
              <MapPin className="h-3.5 w-3.5 text-cyber-purple" />
              <span className="line-clamp-1">{ticket.venue}</span>
            </div>
          </div>
        </div>

        {/* Ownership Badge */}
        <div className="space-y-1">
          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Owner Wallet</span>
          <div className="text-[11px] font-mono text-gray-300 bg-cyber-dark/40 border border-cyber-border/40 px-2 py-1 rounded-lg">
            {ticket.owner}
          </div>
        </div>

        {/* Dynamic Context Buttons (Transfer/Resell) */}
        {!isMarketplace && !isUsed && (
          <div className="flex flex-wrap gap-2 pt-2 border-t border-cyber-border/30">
            {ticket.transferable && (
              <button
                onClick={() => {
                  setTransferOpen(!transferOpen);
                  setResaleOpen(false);
                }}
                className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-cyber-card border border-cyber-border py-2 text-xs font-bold text-white hover:border-cyber-purple hover:text-cyber-purple transition duration-200"
              >
                Direct Transfer
              </button>
            )}
            
            {ticket.allowResale && !ticket.isListed && (
              <button
                onClick={() => {
                  setResaleOpen(!resaleOpen);
                  setTransferOpen(false);
                }}
                className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-cyber-card border border-cyber-border py-2 text-xs font-bold text-white hover:border-cyber-cyan hover:text-cyber-cyan transition duration-200"
              >
                List for Resale
              </button>
            )}

            {ticket.isListed && (
              <button
                onClick={() => onCancelResale(ticket.tokenId)}
                className="w-full flex items-center justify-center gap-1 rounded-xl bg-red-950/20 border border-red-500/30 py-2 text-xs font-bold text-red-400 hover:bg-red-950/50 transition duration-200"
              >
                Cancel Resale Listing ({ethers.formatEther(ticket.resalePrice || "0")} ETH)
              </button>
            )}
          </div>
        )}

        {/* Attendance Badge Claimed Details */}
        {isUsed && (
          <div className="pt-2 border-t border-cyber-border/30">
            <button
              onClick={() => onViewBadge(ticket.tokenId)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyber-emerald/20 to-cyber-cyan/15 border border-cyber-emerald/45 py-2 text-xs font-black text-cyber-emerald shadow-emerald-glow hover:scale-[1.01] transition duration-200"
            >
              <Award className="h-4 w-4 animate-bounce" /> Claimed Attendance Badge NFT
            </button>
          </div>
        )}

        {/* Forms expansion */}
        {transferOpen && (
          <form onSubmit={handleTransferSubmit} className="space-y-2 bg-cyber-dark/60 p-3 rounded-xl border border-cyber-purple/30 animate-fadeIn mt-2">
            <label className="text-[10px] font-bold text-cyber-purple uppercase">Recipient Address</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={transferAddress}
                onChange={(e) => setTransferAddress(e.target.value)}
                placeholder="0x..."
                className="flex-grow bg-cyber-card border border-cyber-border rounded-lg px-2 py-1 text-xs font-mono focus:border-cyber-purple outline-none"
              />
              <button type="submit" className="bg-cyber-purple/20 hover:bg-cyber-purple border border-cyber-purple text-white p-1 rounded-lg transition duration-200">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {resaleOpen && (
          <form onSubmit={handleResaleSubmit} className="space-y-2 bg-cyber-dark/60 p-3 rounded-xl border border-cyber-cyan/30 animate-fadeIn mt-2">
            <label className="text-[10px] font-bold text-cyber-cyan uppercase">Set resale price (ETH)</label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.001"
                value={resalePrice}
                onChange={(e) => setResalePrice(e.target.value)}
                placeholder="e.g. 0.012"
                className="flex-grow bg-cyber-card border border-cyber-border rounded-lg px-2 py-1 text-xs font-mono focus:border-cyber-cyan outline-none"
              />
              <button type="submit" className="bg-cyber-cyan/20 hover:bg-cyber-cyan border border-cyber-cyan text-white px-3 py-1 rounded-lg text-xs font-bold transition duration-200">
                List
              </button>
            </div>
            <p className="text-[9px] text-gray-500 font-medium">Anti-scalping markup limit applied.</p>
          </form>
        )}
      </div>

      {/* Ticket Right Side Stub (QR display or purchase details) */}
      <div className={`p-6 md:p-8 flex flex-col justify-center items-center gap-3 relative md:w-56 bg-cyber-card/60`}>
        {/* Decorative Ticket Perforation Cuts (Visual Premium Design) */}
        <div className="absolute top-0 left-0 -translate-x-[6px] -translate-y-[6px] h-3 w-3 bg-[#03000a] rounded-full hidden md:block"></div>
        <div className="absolute bottom-0 left-0 -translate-x-[6px] translate-y-[6px] h-3 w-3 bg-[#03000a] rounded-full hidden md:block"></div>

        {isMarketplace ? (
          <div className="w-full flex flex-col items-center gap-4">
            <div className="text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Secondary Price</span>
              <div className="text-xl font-black text-cyber-cyan font-mono">{ethers.formatEther(ticket.resalePrice)} ETH</div>
            </div>
            <button
              onClick={() => onBuyResale(ticket)}
              className="w-full btn-gradient flex items-center justify-center gap-1 rounded-xl py-2.5 text-xs font-bold text-white"
            >
              <DollarSign className="h-4 w-4" /> Purchase Ticket
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2">
            {!isUsed ? (
              <>
                <button
                  onClick={() => setShowQrModal(true)}
                  className="p-3 bg-cyber-dark hover:bg-cyber-cyan/15 rounded-2xl border border-cyber-border/80 hover:border-cyber-cyan/40 transition duration-300 shadow-cyan-glow group"
                >
                  <QrCode className="h-10 w-10 text-cyber-cyan group-hover:scale-105 transition" />
                </button>
                <span className="text-[10px] font-bold text-gray-400">View Pass QR Code</span>
              </>
            ) : (
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full bg-cyber-emerald/10 border border-cyber-emerald/30 flex items-center justify-center mx-auto badge-badge">
                  <Award className="h-8 w-8 text-cyber-emerald" />
                </div>
                <span className="text-[10px] font-bold text-cyber-emerald uppercase tracking-widest block">CHECKED IN</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* QR Code expansion modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="glass-panel border-cyber-cyan/35 rounded-3xl p-6 md:p-8 max-w-sm w-full text-center space-y-4 animate-scaleUp">
            <h3 className="text-lg font-extrabold text-white">{ticket.eventName}</h3>
            <p className="text-xs text-gray-400">Present this secure cryptographically signed QR code at the door for entry.</p>
            
            <div className="bg-white p-4 rounded-2xl max-w-[200px] mx-auto border-4 border-cyber-cyan/50 shadow-cyan-glow">
              <img src={qrCodeUrl} alt="Ticket QR Code" className="w-full h-full object-contain" />
            </div>

            <span className="text-[10px] font-mono text-cyber-cyan font-bold block pt-1">
              Token ID: {ticket.tokenId}
            </span>

            <button
              onClick={() => setShowQrModal(false)}
              className="w-full rounded-xl bg-cyber-card border border-cyber-border py-2 text-xs font-bold text-white hover:border-cyber-cyan transition duration-200"
            >
              Close Pass
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
