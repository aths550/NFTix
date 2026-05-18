"use client";

import React, { useState } from "react";
import { 
  Mail, 
  MessageSquare, 
  Send, 
  Sparkles, 
  ShieldAlert, 
  MessageCircle, 
  Smartphone, 
  ArrowLeft, 
  CheckCircle2, 
  Loader2 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepared, setPrepared] = useState(false);

  const targetNumber = "9503981129"; // Developer support phone number
  const targetCountryCode = "91"; // India country code (+91)
  const fullTargetPhone = targetCountryCode + targetNumber; // 919503981129

  // Helper to format the message text for WhatsApp (uses markdown * for bold)
  const getWhatsAppMessageText = () => {
    return `🔥 *NFTix Support Ticket* 🔥\n\n` +
           `👤 *Name:* ${name}\n` +
           `📧 *Email:* ${email}\n` +
           `📱 *Sender Phone:* ${phone}\n\n` +
           `💬 *Message Details:*\n${message}`;
  };

  // Helper to format the message text for SMS (plain text, no * formatting)
  const getSMSMessageText = () => {
    return `NFTix Support Ticket\n\n` +
           `Name: ${name}\n` +
           `Email: ${email}\n` +
           `Sender Phone: ${phone}\n\n` +
           `Message: ${message}`;
  };

  const handlePrepare = (e) => {
    e.preventDefault();
    setIsPreparing(true);
    
    // Simulate cyberpunk security encryption/packaging
    setTimeout(() => {
      setIsPreparing(false);
      setPrepared(true);
      
      // Auto-trigger WhatsApp dispatch as primary convenience
      handleWhatsAppDispatch();
    }, 1500);
  };

  const handleWhatsAppDispatch = () => {
    const text = getWhatsAppMessageText();
    const url = `https://api.whatsapp.com/send?phone=${fullTargetPhone}&text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handleSMSDispatch = () => {
    const text = getSMSMessageText();
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || 
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const smsUrl = isIOS 
      ? `sms:+${fullTargetPhone}&body=${encodeURIComponent(text)}`
      : `sms:+${fullTargetPhone}?body=${encodeURIComponent(text)}`;
    window.open(smsUrl, "_blank");
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setPhone("");
    setMessage("");
    setPrepared(false);
  };

  return (
    <div className="min-h-screen py-16 px-4 max-w-5xl mx-auto space-y-12 relative grid-bg">
      <div className="absolute top-1/4 right-1/4 h-[250px] w-[250px] rounded-full bg-cyber-cyan/5 blur-[100px] pointer-events-none"></div>

      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-3xl md:text-5xl font-black text-white">Contact & Support Channels</h1>
        <p className="text-sm text-gray-400">
          Need support with a Sepolia contract interaction, NFT metadata pinning, or wallet connections? Send our developer team a note!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
        {/* Support items */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-panel p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyber-cyan/15 border border-cyber-cyan/35 flex items-center justify-center text-cyber-cyan shadow-cyan-glow">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Developer Inquiries</h3>
            <p className="text-[11px] text-gray-400 leading-tight">
              For smart contract integrations, partnership deployments, or auditing queries:{" "}
              <span className="text-cyber-cyan font-mono block mt-1">support@nftix.network</span>
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyber-purple/15 border border-cyber-purple/35 flex items-center justify-center text-cyber-purple shadow-purple-glow">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-white">Community & Discord</h3>
            <p className="text-[11px] text-gray-400 leading-tight">
              Join our active decentralization builders discord community for faucet links and testnet debugs.{" "}
              <span className="text-cyber-purple font-mono block mt-1">discord.gg/nftix-web3</span>
            </p>
          </div>
        </div>

        {/* Dynamic Form Container with AnimatePresence */}
        <div className="md:col-span-2 relative">
          <AnimatePresence mode="wait">
            {!prepared ? (
              <motion.div
                key="support-form"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="glass-panel p-6 sm:p-8 rounded-3xl bg-[#0a0514]/40 border-cyber-purple/35 shadow-purple-glow"
              >
                <form onSubmit={handlePrepare} className="space-y-4">
                  <div className="border-b border-cyber-border/40 pb-4">
                    <h3 className="text-lg font-extrabold text-white flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-cyber-cyan animate-pulse" /> Dispatch encrypted ticket
                    </h3>
                    <p className="text-[10px] text-gray-500">
                      Submit a query. Your ticket is packaged locally and routed through direct communication secure gateways.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Your Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alex"
                        className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Your Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. alex@gmail.com"
                        className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Your Phone Number (Senders Number)</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210 (your mobile number)"
                      className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Message Details</label>
                    <textarea
                      rows="4"
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Explain the issues you are facing, including any contract revert reasons or MetaMask RPC errors..."
                      className="w-full bg-cyber-dark/85 border border-cyber-border rounded-xl px-4 py-2.5 text-xs focus:border-cyber-purple outline-none resize-none transition-all"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isPreparing}
                    className="w-full btn-gradient-purple flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-black text-white hover:cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                  >
                    {isPreparing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Packaging ticket payload...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" /> Prepare Secure Dispatch
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div
                key="dispatch-center"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="glass-panel p-6 sm:p-8 rounded-3xl bg-[#0a0514]/65 border-cyber-cyan/35 shadow-cyan-glow space-y-6"
              >
                <div className="text-center space-y-3 pb-4 border-b border-cyber-border/40">
                  <div className="w-14 h-14 rounded-2xl bg-cyber-cyan/15 border border-cyber-cyan/35 flex items-center justify-center text-cyber-cyan shadow-cyan-glow mx-auto animate-pulse">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-extrabold text-white tracking-wide">Ticket Prepared & Secured!</h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                    We have successfully packaged your ticket. To send it directly to our lead developer support hotline from your own phone number, use one of the secure dispatch gateways below.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* WhatsApp Gateway Button */}
                  <button
                    onClick={handleWhatsAppDispatch}
                    className="flex flex-col items-center justify-center p-6 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/20 hover:border-emerald-500/50 shadow-emerald-glow transition-all group duration-300 text-center space-y-2 cursor-pointer"
                  >
                    <MessageCircle className="h-8 w-8 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-bold text-white">Dispatch via WhatsApp</span>
                    <span className="text-[10px] text-emerald-300 font-medium">Opens WhatsApp app/web instantly</span>
                  </button>

                  {/* Cellular SMS Gateway Button */}
                  <button
                    onClick={handleSMSDispatch}
                    className="flex flex-col items-center justify-center p-6 rounded-2xl bg-cyber-purple/10 hover:bg-cyber-purple/25 border border-cyber-purple/20 hover:border-cyber-purple/50 shadow-purple-glow transition-all group duration-300 text-center space-y-2 cursor-pointer"
                  >
                    <Smartphone className="h-8 w-8 text-cyber-purple group-hover:scale-110 transition-transform" />
                    <span className="text-sm font-bold text-white">Dispatch via SMS</span>
                    <span className="text-[10px] text-cyber-purple font-medium">Launches native messenger client</span>
                  </button>
                </div>

                {/* Cyber Alert Box */}
                <div className="glass-panel p-4 rounded-xl border-amber-500/20 bg-amber-500/5 flex items-start gap-3">
                  <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5 animate-bounce" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-amber-400 tracking-wide">Direct-to-Hotline Protocol</h4>
                    <p className="text-[10px] text-gray-400 leading-relaxed">
                      By dispatching via these links, the message is sent directly from your own phone number. This ensures our developers see your authentic contact details immediately, allowing them to reply directly to your phone via text or call.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-2">
                  <button
                    onClick={() => setPrepared(false)}
                    className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" /> Edit Ticket Details
                  </button>
                  <button
                    onClick={handleReset}
                    className="text-xs font-bold text-cyber-cyan hover:text-white transition-all border border-cyber-cyan/30 rounded-xl px-4 py-2.5 hover:bg-cyber-cyan/15 hover:shadow-cyan-glow cursor-pointer"
                  >
                    Submit New Query
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
