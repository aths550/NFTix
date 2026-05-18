"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { ethers } from "ethers";
import { useWeb3 } from "../../../context/Web3Context";
import { useNFTix } from "../../../hooks/useNFTix";
import { Loader2, Plus, LayoutDashboard, Calendar, Ticket, DollarSign, Wallet, Users, BarChart3, ShieldAlert, Award } from "lucide-react";

export default function OrganizerDashboard() {
  const { account, connectWallet, isSepolia, contract } = useWeb3();
  const { createEventOnChain, withdrawFundsOnChain, txLoading, txError } = useNFTix();

  const [activeTab, setActiveTab] = useState("analytics");
  
  // Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Smart Contract Balance State
  const [withdrawableBalance, setWithdrawableBalance] = useState("0");
  const [loadingBalance, setLoadingBalance] = useState(false);

  // Form State
  const [eventName, setEventName] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [ticketPrice, setTicketPrice] = useState("");
  const [maxTickets, setMaxTickets] = useState("");
  const [transferable, setTransferable] = useState(true);
  const [allowResale, setAllowResale] = useState(true);
  const [markupPercent, setMarkupPercent] = useState(120);
  const [vipPrice, setVipPrice] = useState("");
  const [maxVip, setMaxVip] = useState("");
  const [bannerFile, setBannerFile] = useState(null);
  
  const [creationStatus, setCreationStatus] = useState("");

  useEffect(() => {
    if (account) {
      fetchAnalytics();
      fetchContractBalance();
    }
  }, [account, contract]);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await axios.get(`/api/organizer/analytics/${account}`);
      setAnalytics(res.data);
    } catch (err) {
      console.warn("Express backend unavailable. Initializing offline organizer simulator.");
      // Fallback local mockup analytics
      setAnalytics({
        summary: {
          totalEventsCreated: 3,
          totalTicketsSold: 45,
          totalRevenueEth: "0.45",
          scanRatePercentage: 88,
          activeAttendees: 39,
          unsoldTickets: 1255
        },
        revenueByEvent: [
          { eventName: "Nebula Music Festival 2026", primarySales: "0.12", resaleRoyalties: "0.006", total: "0.126" },
          { eventName: "Global Web3 Developer Summit", primarySales: "0.24", resaleRoyalties: "0.012", total: "0.252" },
          { eventName: "Vaporwave Synth Symphony", primarySales: "0.09", resaleRoyalties: "0.000", total: "0.090" }
        ],
        recentCheckIns: [
          { tokenId: 104, eventName: "Nebula Music Festival 2026", attendeeAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", isVip: true, scannedTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(), status: "APPROVED" },
          { tokenId: 108, eventName: "Nebula Music Festival 2026", attendeeAddress: "0x15d34AAf54a67C6890253f90282d09d12A5786C1", isVip: false, scannedTime: new Date(Date.now() - 1000 * 60 * 42).toISOString(), status: "APPROVED" }
        ]
      });
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchContractBalance = async () => {
    if (!contract || !account) return;
    setLoadingBalance(true);
    try {
      const bal = await contract.organizerBalances(account);
      setWithdrawableBalance(ethers.formatEther(bal));
    } catch (err) {
      console.error("Failed to query withdrawable balance:", err);
    } finally {
      setLoadingBalance(false);
    }
  };

  const handleWithdrawFunds = async () => {
    if (parseFloat(withdrawableBalance) <= 0) {
      alert("Withdrawable balance is zero.");
      return;
    }
    try {
      await withdrawFundsOnChain();
      alert("Sweeping funds complete! Your wallet has been credited.");
      await fetchContractBalance();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!isSepolia) return alert("Wrong network connection!");

    setCreationStatus("Connecting backend IPFS network...");
    try {
      // 1. Upload Event Banner and JSON details to IPFS via Backend
      const formData = new FormData();
      formData.append("name", eventName);
      formData.append("description", description);
      formData.append("venue", venue);
      const timestamp = Math.floor(new Date(dateTime).getTime() / 1000);
      formData.append("dateTime", timestamp);
      formData.append("ticketPrice", ticketPrice);
      formData.append("maxTickets", maxTickets);
      formData.append("transferable", transferable);
      formData.append("allowResale", allowResale);
      formData.append("maxResaleMarkupPercentage", markupPercent);
      formData.append("vipPrice", vipPrice || "0");
      formData.append("maxVipTickets", maxVip || "0");
      formData.append("organizer", account);
      if (bannerFile) {
        formData.append("banner", bannerFile);
      }

      setCreationStatus("Uploading banner and metadata to Pinata IPFS...");
      const ipfsRes = await axios.post("/api/events", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const bannerIpfsUri = ipfsRes.data.event.bannerUri;

      // 2. Submit Transaction on-chain (MetaMask popup)
      setCreationStatus("Submitting createEvent to NFTix Smart Contract...");
      
      const priceWei = ethers.parseEther(ticketPrice);
      const vipPriceWei = vipPrice ? ethers.parseEther(vipPrice) : 0n;
      const maxVipNum = maxVip ? parseInt(maxVip) : 0n;

      await createEventOnChain(
        eventName,
        description,
        venue,
        timestamp,
        priceWei,
        parseInt(maxTickets),
        bannerIpfsUri,
        transferable,
        allowResale,
        parseInt(markupPercent),
        vipPriceWei,
        maxVipNum
      );

      setCreationStatus("Event successfully created!");
      alert("Hooray! Smart contract event initialized on Sepolia!");
      
      // Clear Form Fields
      setEventName("");
      setDescription("");
      setVenue("");
      setDateTime("");
      setTicketPrice("");
      setMaxTickets("");
      setVipPrice("");
      setMaxVip("");
      setBannerFile(null);
      setCreationStatus("");
      setActiveTab("analytics");
      fetchAnalytics();
    } catch (err) {
      console.error(err);
      setCreationStatus("");
    }
  };

  if (!account) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-6 max-w-md mx-auto px-4 text-center">
        <LayoutDashboard className="h-16 w-16 text-cyber-cyan/50 animate-pulse" />
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Organizer Dashboard</h2>
          <p className="text-xs text-gray-500">
            Please connect your MetaMask wallet to deploy new event smart contracts, withdrawal ticket sales, and track attendee metrics.
          </p>
        </div>
        <button
          onClick={connectWallet}
          className="w-full btn-gradient px-8 py-3.5 rounded-2xl text-sm font-bold text-white flex items-center justify-center gap-2"
        >
          <Wallet className="h-4 w-4" /> Connect MetaMask
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 max-w-7xl mx-auto space-y-10 relative">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-cyber-border/40 pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-5xl font-black text-white">Organizer Management Panel</h1>
          <p className="text-xs font-mono text-gray-400">Connected Signer: {account}</p>
        </div>
        
        {/* Withdrawable Sweep Panel */}
        <div className="glass-panel p-4 rounded-2xl flex items-center gap-4 bg-[#0a0514]/40 border-cyber-cyan/35 shadow-cyan-glow">
          <div className="space-y-1">
            <span className="block text-[10px] text-gray-500 font-bold uppercase">Contract Withdrawable</span>
            <div className="text-lg font-black text-cyber-cyan font-mono">
              {loadingBalance ? <Loader2 className="h-4 w-4 animate-spin text-cyber-cyan" /> : `${withdrawableBalance} ETH`}
            </div>
          </div>
          <button
            onClick={handleWithdrawFunds}
            disabled={txLoading || parseFloat(withdrawableBalance) <= 0}
            className="btn-gradient-purple px-4 py-2.5 rounded-xl text-xs font-black text-white disabled:opacity-40"
          >
            Sweep Funds
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-cyber-border/40 gap-6">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`pb-4 text-sm font-bold flex items-center gap-2 transition duration-200 border-b-2 ${
            activeTab === "analytics"
              ? "text-cyber-cyan border-cyber-cyan text-glow-cyan"
              : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          <BarChart3 className="h-4 w-4" /> Analytics & Attendee Logs
        </button>
        <button
          onClick={() => setActiveTab("create")}
          className={`pb-4 text-sm font-bold flex items-center gap-2 transition duration-200 border-b-2 ${
            activeTab === "create"
              ? "text-cyber-purple border-cyber-purple text-glow-purple"
              : "text-gray-500 border-transparent hover:text-gray-300"
          }`}
        >
          <Plus className="h-4 w-4" /> Deploy Event Smart Contract
        </button>
      </div>

      {/* Content */}
      <div className="space-y-6">
        {activeTab === "analytics" ? (
          loadingAnalytics ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="h-8 w-8 text-cyber-cyan animate-spin" />
              <span className="text-sm font-bold text-gray-400 font-mono">Loading telemetry database...</span>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Metrics blocks */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-panel p-5 rounded-2xl bg-cyber-card/40">
                  <span className="text-[10px] text-gray-500 font-bold uppercase">Total Tickets Sold</span>
                  <div className="text-2xl font-black text-white font-mono mt-1">{analytics.summary.totalTicketsSold} Passes</div>
                </div>
                <div className="glass-panel p-5 rounded-2xl bg-cyber-card/40">
                  <span className="text-[10px] text-gray-500 font-bold uppercase">Aggregated Sales</span>
                  <div className="text-2xl font-black text-cyber-emerald font-mono mt-1">{analytics.summary.totalRevenueEth} ETH</div>
                </div>
                <div className="glass-panel p-5 rounded-2xl bg-cyber-card/40">
                  <span className="text-[10px] text-gray-500 font-bold uppercase">Check-In Scan Rate</span>
                  <div className="text-2xl font-black text-cyber-cyan font-mono mt-1">{analytics.summary.scanRatePercentage}%</div>
                </div>
                <div className="glass-panel p-5 rounded-2xl bg-cyber-card/40">
                  <span className="text-[10px] text-gray-500 font-bold uppercase">Active In Venue</span>
                  <div className="text-2xl font-black text-[#ff007a] font-mono mt-1">{analytics.summary.activeAttendees} Guests</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Event Breakdown */}
                <div className="glass-panel p-6 rounded-3xl bg-[#0a0514]/30 space-y-4">
                  <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-cyber-cyan" /> Event Revenue Matrix
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="text-gray-500 border-b border-cyber-border">
                        <tr>
                          <th className="pb-3">Event title</th>
                          <th className="pb-3 text-right">Primary Sales</th>
                          <th className="pb-3 text-right">Secondary Royalties (5%)</th>
                          <th className="pb-3 text-right">Net Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-cyber-border/40 text-gray-300">
                        {analytics.revenueByEvent.map((item, idx) => (
                          <tr key={idx} className="hover:bg-cyber-card/30">
                            <td className="py-3 font-medium text-white">{item.eventName}</td>
                            <td className="py-3 text-right font-mono">{item.primarySales} ETH</td>
                            <td className="py-3 text-right font-mono text-cyber-purple">+{item.resaleRoyalties} ETH</td>
                            <td className="py-3 text-right font-mono font-bold text-cyber-emerald">{item.total} ETH</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Recent scan logs */}
                <div className="glass-panel p-6 rounded-3xl bg-[#0a0514]/30 space-y-4">
                  <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                    <Award className="h-5 w-5 text-cyber-purple" /> Recent Scan Entrance Logs
                  </h3>
                  <div className="space-y-3">
                    {analytics.recentCheckIns.map((log, idx) => (
                      <div key={idx} className="p-3 bg-cyber-card border border-cyber-border rounded-xl flex justify-between items-center text-xs">
                        <div className="space-y-1">
                          <span className="font-bold text-white block">{log.eventName}</span>
                          <span className="text-[10px] text-gray-500 font-mono">Token: #{log.tokenId} | Holder: {log.attendeeAddress.substring(0, 6)}...{log.attendeeAddress.substring(log.attendeeAddress.length - 4)}</span>
                        </div>
                        <div className="text-right space-y-1">
                          <span className="rounded bg-cyber-emerald/10 border border-cyber-emerald/30 text-[9px] font-black text-cyber-emerald px-1.5 py-0.5 uppercase">
                            {log.status}
                          </span>
                          <span className="block text-[9px] text-gray-500 font-medium">Scanned: {new Date(log.scannedTime).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )
        ) : (
          /* Create Event Form */
          <div className="glass-panel p-6 sm:p-8 rounded-3xl bg-[#0a0514]/40 border-cyber-purple/30 shadow-purple-glow max-w-3xl mx-auto">
            <form onSubmit={handleCreateEvent} className="space-y-6">
              <div className="border-b border-cyber-border/40 pb-4">
                <h3 className="text-xl font-extrabold text-white">Event Specification Parameters</h3>
                <p className="text-[10px] text-gray-500">Configure decentralized parameters. Ticket assets are minted as safe ERC-721 NFTs.</p>
              </div>

              {/* Form Input fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Event Title</label>
                  <input
                    type="text"
                    required
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="e.g. Nebula Music Festival"
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Venue</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Laser Arena, New York"
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Date and Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={dateTime}
                    onChange={(e) => setDateTime(e.target.value)}
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Upload Banner Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setBannerFile(e.target.files[0])}
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Regular Ticket Price (ETH)</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={ticketPrice}
                    onChange={(e) => setTicketPrice(e.target.value)}
                    placeholder="e.g. 0.01"
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Max Ticket Supply</label>
                  <input
                    type="number"
                    required
                    value={maxTickets}
                    onChange={(e) => setMaxTickets(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">VIP Price (ETH - optional)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={vipPrice}
                    onChange={(e) => setVipPrice(e.target.value)}
                    placeholder="Leave empty if no VIP tier"
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase">Max VIP Ticket Supply</label>
                  <input
                    type="number"
                    value={maxVip}
                    onChange={(e) => setMaxVip(e.target.value)}
                    placeholder="Leave empty if no VIP tier"
                    className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Description</label>
                <textarea
                  rows="3"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain event details, schedules, artists, and exclusive VIP privileges..."
                  className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none resize-none"
                ></textarea>
              </div>

              {/* Toggles */}
              <div className="bg-cyber-dark/40 border border-cyber-border p-5 rounded-2xl space-y-4">
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Decentralized Resale Rules</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  
                  {/* Transferable toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">Lock Peer-to-Peer Transfers</span>
                      <span className="text-[10px] text-gray-500 leading-tight block">Force resales to use contract marketplace (prevents off-platform scalp payments).</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={!transferable}
                      onChange={(e) => setTransferable(!e.target.checked)}
                      className="h-4 w-4 bg-cyber-card border border-cyber-border rounded focus:ring-0 focus:outline-none"
                    />
                  </div>

                  {/* Resale allow toggle */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-white block">Allow Marketplace Reselling</span>
                      <span className="text-[10px] text-gray-500 leading-tight block">Permit buyers to list tickets on secondary marketplace.</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={allowResale}
                      onChange={(e) => setAllowResale(e.target.checked)}
                      className="h-4 w-4 bg-cyber-card border border-cyber-border rounded focus:ring-0 focus:outline-none"
                    />
                  </div>

                  {/* Markup percentage */}
                  {allowResale && (
                    <div className="space-y-1 col-span-2">
                      <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                        <span>ANTI-SCALPING MARKUP PRICE CEILING</span>
                        <span className="text-cyber-cyan font-mono">{markupPercent}% of original price</span>
                      </div>
                      <input
                        type="range"
                        min="100"
                        max="200"
                        value={markupPercent}
                        onChange={(e) => setMarkupPercent(e.target.value)}
                        className="w-full accent-cyber-cyan"
                      />
                      <span className="text-[9px] text-gray-500 block leading-tight">If set to 120%, a buyer can resell a 0.01 ETH ticket for at most 0.012 ETH. Organizers receive a 5% royalty fee on secondary sales automatically.</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Submit panel */}
              <div className="space-y-4 pt-2">
                {!isSepolia && (
                  <div className="bg-red-950/20 border border-red-500/25 p-4 rounded-xl flex items-start gap-3">
                    <ShieldAlert className="h-5 w-5 text-red-400 shrink-0" />
                    <span className="text-[10px] text-red-300">
                      Wrong network connection. Connect your MetaMask signer to Sepolia network to compile and deploy.
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={txLoading}
                  className="w-full btn-gradient-purple flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black text-white disabled:opacity-40"
                >
                  {txLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" /> Deploying Event Contract...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Initialize Event Contract
                    </>
                  )}
                </button>

                {creationStatus && (
                  <div className="text-center text-[10px] font-mono text-cyber-cyan animate-pulse">
                    {creationStatus}
                  </div>
                )}

                {txError && (
                  <div className="text-center text-[10px] text-red-400 bg-red-950/20 border border-red-500/30 p-3 rounded-xl leading-tight font-mono">
                    {txError}
                  </div>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
