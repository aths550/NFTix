"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { ethers } from "ethers";
import confetti from "canvas-confetti";
import { Calendar, MapPin, ShieldAlert, Award, Ticket, Loader2, ArrowLeft, Check } from "lucide-react";
import { useWeb3 } from "../../../context/Web3Context";
import { useNFTix } from "../../../hooks/useNFTix";
import Link from "next/link";

export default function EventDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { account, connectWallet, isSepolia, contract } = useWeb3();
  const { buyTicketOnChain, txLoading, txError } = useNFTix();

  const [event, setEvent] = useState(null);
  const [loadingEvent, setLoadingEvent] = useState(true);
  const [selectedVip, setSelectedVip] = useState(false);
  const [mintStatus, setMintStatus] = useState(""); // progress reporting
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [mintedTokenId, setMintedTokenId] = useState(null);

  const BACKEND_URL = `/api/events/${id}`;

  const fallbackEvents = {
    1: {
      id: 1,
      name: "Nebula Music Festival 2026",
      description: "An immersive audiovisual cosmic journey featuring electronic giants, virtual reality environments, and live hologram DJ sets in a stunning laser arena.",
      venue: "Hyperion Laser Dome, New York",
      dateTime: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 30,
      ticketPrice: "0.01",
      vipPrice: "0.025",
      maxTickets: 500,
      ticketsSold: 12,
      bannerUri: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 120,
      vipTicketsCount: 4,
      maxVipTickets: 50,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
    },
    2: {
      id: 2,
      name: "Global Web3 Developer Summit",
      description: "The premier gathering for blockchain engineers, protocol designers, and dApp creators. Features workshops, panels, and an intense 48-hour hackathon. Dive deep into ZK-Rollups, Account Abstraction, and decentralized storage systems.",
      venue: "Metropolitan Crypto Center, San Francisco",
      dateTime: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 45,
      ticketPrice: "0.005",
      vipPrice: "0.015",
      maxTickets: 1000,
      ticketsSold: 8,
      bannerUri: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop",
      allowResale: true,
      transferable: false,
      maxResaleMarkupPercentage: 110,
      vipTicketsCount: 2,
      maxVipTickets: 100,
      organizer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    },
    3: {
      id: 3,
      name: "Vaporwave Synth Symphony",
      description: "A neon-soaked retro-futuristic audio tribute with dynamic retro wave aesthetics, live synthesizers, and premium digital collectibles for all attendees. Relive the neon-lit 80s dream in high fidelity.",
      venue: "Retro Arcade Hall, Tokyo",
      dateTime: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 60,
      ticketPrice: "0.008",
      vipPrice: "0",
      maxTickets: 300,
      ticketsSold: 25,
      bannerUri: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200&auto=format&fit=crop",
      allowResale: false,
      transferable: true,
      maxResaleMarkupPercentage: 100,
      vipTicketsCount: 0,
      maxVipTickets: 0,
      organizer: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
    }
  };

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    setLoadingEvent(true);
    try {
      const response = await axios.get(BACKEND_URL);
      if (response.data) {
        setEvent(response.data);
      } else {
        setEvent(fallbackEvents[id] || fallbackEvents[1]);
      }
    } catch (error) {
      console.warn("Backend unreached. Simulating Event detail view.");
      setEvent(fallbackEvents[id] || fallbackEvents[1]);
    } finally {
      setLoadingEvent(false);
    }
  };

  const handlePurchase = async () => {
    if (!account) {
      await connectWallet();
      return;
    }

    if (!isSepolia) {
      alert("Please switch network to Ethereum Sepolia to proceed!");
      return;
    }

    setMintStatus("Connecting contract interface...");
    try {
      const ticketPriceEth = selectedVip ? event.vipPrice : event.ticketPrice;
      const priceWei = ethers.parseEther(ticketPriceEth);

      // 1. Compile ticket metadata & upload to IPFS via backend
      setMintStatus("Generating ticket NFT metadata on IPFS...");
      const ticketId = Math.floor(Math.random() * 100000) + 1; // Temporary ID for metadata
      
      const metadataPayload = {
        eventName: event.name,
        eventDate: event.dateTime,
        venue: event.venue,
        ticketId,
        ownerAddress: account,
        isVip: selectedVip,
        eventId: event.id
      };

      const metaRes = await axios.post("/api/tickets/mint-metadata", metadataPayload);
      const ipfsTokenUri = metaRes.data.ipfsUrl;

      // 2. Submit Transaction on-chain (MetaMask popup prompt)
      setMintStatus("Requesting contract purchase in MetaMask...");
      
      // Calculate token ID generated from contract
      const receipt = await buyTicketOnChain(event.id, selectedVip, ipfsTokenUri, priceWei);

      setMintStatus("Finalizing transaction confirmations...");

      // 3. Register Sale off-chain on backend cache
      await axios.post(`/api/events/${event.id}/sell`, { isVip: selectedVip });

      // Trigger Confetti Celebration!
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      setPurchaseSuccess(true);
      setMintStatus("NFT Ticket successfully minted!");
      
    } catch (error) {
      console.error("Booking transaction aborted:", error);
      setMintStatus("");
    }
  };

  if (loadingEvent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 text-cyber-cyan animate-spin" />
        <span className="text-sm font-bold text-gray-400">Syncing event parameters...</span>
      </div>
    );
  }

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="min-h-screen py-12 px-4 max-w-7xl mx-auto space-y-8 relative">
      <Link href="/events" className="inline-flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-cyber-cyan transition duration-200">
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Banner image */}
          <div className="rounded-3xl overflow-hidden h-96 relative border border-cyber-border shadow-purple-glow bg-cyber-card">
            <img
              src={event.bannerUri && event.bannerUri.startsWith("http") && !event.bannerUri.includes("QmNebula") && !event.bannerUri.includes("QmWeb3") && !event.bannerUri.includes("QmSynth") ? event.bannerUri : event.bannerUri = event.id === 1 ? "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop" : event.id === 2 ? "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop" : "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1200&auto=format&fit=crop"}
              alt={event.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="glass-panel p-8 rounded-3xl space-y-6 bg-[#0a0514]/40">
            <h1 className="text-3xl sm:text-4xl font-black text-white">{event.name}</h1>
            
            <div className="flex flex-wrap gap-6 py-4 border-y border-cyber-border/40">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-cyber-purple/10 border border-cyber-purple/35 text-cyber-purple rounded-xl"><Calendar className="h-5 w-5" /></div>
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Time slot</span>
                  <span className="text-xs font-bold text-gray-200">{formatDate(event.dateTime)}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-cyber-purple/10 border border-cyber-purple/35 text-cyber-purple rounded-xl"><MapPin className="h-5 w-5 animate-bounce" /></div>
                <div>
                  <span className="block text-[10px] text-gray-500 font-bold uppercase">Location</span>
                  <span className="text-xs font-bold text-gray-200">{event.venue}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-white">About the Event</h3>
              <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">{event.description}</p>
            </div>

            {/* Smart Contract Properties */}
            <div className="bg-cyber-dark/40 border border-cyber-border p-5 rounded-2xl space-y-3">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Contract Security Settings</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-400 block">Anti-scalping markup cap</span>
                  <span className="font-bold text-cyber-cyan font-mono">{event.maxResaleMarkupPercentage}%</span>
                </div>
                <div>
                  <span className="text-gray-400 block">P2P transfer status</span>
                  <span className={`font-bold ${event.transferable ? "text-cyber-emerald" : "text-cyber-pink"}`}>
                    {event.transferable ? "Fully open" : "Market Resale Only"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block">Attendance badge</span>
                  <span className="font-bold text-cyber-emerald flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" /> Soulbound NFT
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Checkout portal */}
        <div className="space-y-6">
          <div className="glass-panel p-6 sm:p-8 rounded-3xl bg-[#0d091a]/85 border-cyber-cyan/30 shadow-cyan-glow space-y-6">
            <h2 className="text-xl font-extrabold text-white border-b border-cyber-border/40 pb-4">Secure Ticket Checkout</h2>

            {/* Selector */}
            {parseFloat(event.vipPrice) > 0 ? (
              <div className="space-y-3">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Select Ticket Tier</span>
                <div className="grid grid-cols-2 gap-3">
                  {/* GA selector */}
                  <div
                    onClick={() => setSelectedVip(false)}
                    className={`p-4 rounded-2xl border cursor-pointer flex flex-col gap-1 transition ${
                      !selectedVip
                        ? "bg-cyber-cyan/15 border-cyber-cyan shadow-cyan-glow"
                        : "bg-cyber-card border-cyber-border hover:border-gray-700"
                    }`}
                  >
                    <span className="text-xs text-gray-400 font-medium">General Entry</span>
                    <span className="text-lg font-black text-white font-mono">{event.ticketPrice} ETH</span>
                  </div>

                  {/* VIP selector */}
                  <div
                    onClick={() => setSelectedVip(true)}
                    className={`p-4 rounded-2xl border cursor-pointer flex flex-col gap-1 transition ${
                      selectedVip
                        ? "bg-cyber-purple/20 border-cyber-purple shadow-purple-glow"
                        : "bg-cyber-card border-cyber-border hover:border-gray-700"
                    }`}
                  >
                    <span className="text-xs text-gray-400 font-medium">VIP Tier</span>
                    <span className="text-lg font-black text-white font-mono">{event.vipPrice} ETH</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-cyber-card border border-cyber-border flex justify-between items-center">
                <div>
                  <span className="text-xs text-gray-400 block font-medium">General Admission Pass</span>
                  <span className="text-[10px] text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">GA Tier</span>
                </div>
                <div className="text-lg font-black text-white font-mono">{event.ticketPrice} ETH</div>
              </div>
            )}

            {/* Wallet verification */}
            {!account ? (
              <button
                onClick={connectWallet}
                className="w-full btn-gradient-purple flex items-center justify-center gap-2 rounded-2xl py-4 text-sm font-bold text-white"
              >
                Connect Wallet to Mint Pass
              </button>
            ) : (
              <div className="space-y-4">
                {/* Network checker alert */}
                {!isSepolia && (
                  <div className="bg-red-950/20 border border-red-500/25 p-4 rounded-2xl flex items-start gap-3">
                    <ShieldAlert className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                    <div className="text-[11px] text-red-300">
                      <span className="font-bold block">Wrong Network Detected</span>
                      Please switch your MetaMask connection to the Sepolia Network to interact.
                    </div>
                  </div>
                )}

                {purchaseSuccess ? (
                  <div className="bg-cyber-emerald/15 border border-cyber-emerald/45 p-4 rounded-2xl text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-cyber-emerald/20 border border-cyber-emerald/40 flex items-center justify-center mx-auto text-cyber-emerald">
                      <Check className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="block text-sm font-black text-white">Purchase Confirmed!</span>
                      <span className="text-[10px] text-gray-400 leading-tight block mt-1">
                        Your NFT ticket asset has successfully minted onto Ethereum Sepolia.
                      </span>
                    </div>
                    <Link href="/dashboard/user" className="w-full block">
                      <button className="w-full bg-cyber-emerald hover:bg-cyber-emerald/80 text-cyber-dark py-2 rounded-xl text-xs font-bold transition">
                        View Owned Tickets
                      </button>
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={handlePurchase}
                    disabled={txLoading}
                    className="w-full btn-gradient flex items-center justify-center gap-2 rounded-2xl py-4 text-sm font-black text-white disabled:opacity-40"
                  >
                    {txLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-white" /> Processing Tx...
                      </>
                    ) : (
                      <>
                        <Ticket className="h-4 w-4" /> Mint NFT Ticket
                      </>
                    )}
                  </button>
                )}

                {/* Progress Reporting Text */}
                {mintStatus && !purchaseSuccess && (
                  <div className="text-center text-[10px] font-mono text-cyber-cyan animate-pulse">
                    {mintStatus}
                  </div>
                )}

                {txError && (
                  <div className="text-center text-[10px] text-red-400 bg-red-950/20 border border-red-500/30 p-3 rounded-xl leading-tight font-mono">
                    {txError}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
