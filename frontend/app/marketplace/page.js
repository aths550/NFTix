"use client";

import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import confetti from "canvas-confetti";
import { Radio, Sparkles, Loader2, HeartHandshake } from "lucide-react";
import { useWeb3 } from "../../context/Web3Context";
import { useNFTix } from "../../hooks/useNFTix";
import TicketCard from "../../components/TicketCard";

export default function MarketplacePage() {
  const { account, connectWallet, isSepolia } = useWeb3();
  const { buyResaleTicketOnChain, txLoading, txError } = useNFTix();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txMessage, setTxMessage] = useState("");

  const fallbackListings = [
    {
      tokenId: 104,
      eventId: 1,
      eventName: "Nebula Music Festival 2026",
      eventDate: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 30,
      venue: "Hyperion Laser Dome, New York",
      isVip: true,
      owner: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", // Hardhat Account 1
      resalePrice: ethers.parseEther("0.021").toString(), // Listed at 0.021 (original VIP price 0.025 - under markup)
      originalPrice: "0.025",
      transferable: true,
      allowResale: true,
      isUsed: false,
      isListed: true,
      maxResaleMarkupPercentage: 120
    },
    {
      tokenId: 206,
      eventId: 2,
      eventName: "Global Web3 Developer Summit",
      eventDate: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 45,
      venue: "Metropolitan Crypto Center, San Francisco",
      isVip: false,
      owner: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
      resalePrice: ethers.parseEther("0.0055").toString(), // Listed at 0.0055 (original GA price 0.005 - 110% cap respected!)
      originalPrice: "0.005",
      transferable: false,
      allowResale: true,
      isUsed: false,
      isListed: true,
      maxResaleMarkupPercentage: 110
    }
  ];

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    setLoading(true);
    // Simulate smart contract state load
    setTimeout(() => {
      setListings(fallbackListings);
      setLoading(false);
    }, 800);
  };

  const handleBuyResale = async (ticket) => {
    if (!account) {
      await connectWallet();
      return;
    }

    if (!isSepolia) {
      alert("Please switch network to Sepolia to execute buy transaction.");
      return;
    }

    try {
      setTxMessage("Triggering marketplace resale purchase transaction...");
      
      const priceWei = BigInt(ticket.resalePrice);
      await buyResaleTicketOnChain(ticket.tokenId, priceWei);

      setTxMessage("Finalizing ownership changes...");

      // Confetti celebration!
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });

      // Filter bought ticket out of listed array
      setListings(listings.filter((l) => l.tokenId !== ticket.tokenId));
      setTxMessage("");
      alert("Hooray! Secondary market ticket purchased successfully!");
    } catch (err) {
      console.error(err);
      setTxMessage("");
    }
  };

  return (
    <div className="min-h-screen py-16 px-4 max-w-7xl mx-auto space-y-10 relative">
      {/* Background Neon glows */}
      <div className="absolute top-1/3 right-1/4 h-[300px] w-[300px] rounded-full bg-cyber-purple/5 blur-[100px] pointer-events-none"></div>

      {/* Header */}
      <div className="space-y-4 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 bg-cyber-purple/15 border border-cyber-purple/30 px-3 py-1 rounded-full text-[10px] font-bold text-cyber-purple uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5" /> Peer-to-Peer Secondary Market
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          Anti-Scalping Resale Marketplace
        </h1>
        <p className="text-sm text-gray-400 max-w-xl">
          Purchase active passes from other members. Smart contract code strictly enforces price ceilings (maximum markup limit) set by organizers, entirely eliminating predatory price gouging.
        </p>
      </div>

      {/* Transaction status notifications */}
      {txMessage && (
        <div className="glass-panel border-cyber-cyan/40 bg-cyber-cyan/10 p-4 rounded-2xl flex items-center justify-center gap-3 max-w-md mx-auto animate-pulse text-xs text-cyber-cyan font-bold font-mono">
          <Loader2 className="h-4 w-4 animate-spin" /> {txMessage}
        </div>
      )}

      {txError && (
        <div className="bg-red-950/20 border border-red-500/30 p-4 rounded-2xl max-w-md mx-auto text-center text-xs text-red-400 font-mono leading-tight">
          {txError}
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <Loader2 className="h-10 w-10 text-cyber-cyan animate-spin" />
          <span className="text-sm font-bold text-gray-400 font-mono">Querying listed secondary passes...</span>
        </div>
      ) : (
        <div className="space-y-8">
          {listings.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {listings.map((ticket) => (
                <TicketCard
                  key={ticket.tokenId}
                  ticket={ticket}
                  isMarketplace={true}
                  onBuyResale={handleBuyResale}
                />
              ))}
            </div>
          ) : (
            <div className="glass-panel text-center py-24 rounded-3xl space-y-4">
              <HeartHandshake className="h-12 w-12 text-cyber-purple/60 mx-auto animate-pulse" />
              <div>
                <span className="block text-sm font-bold text-gray-300">Marketplace is currently stable</span>
                <span className="text-xs text-gray-500 block max-w-sm mx-auto mt-1">
                  There are no secondary ticket resales listed for this network. Any owned ticket can be listed by accessing the My Tickets portal.
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
