"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { ShieldCheck, ShieldAlert, Calendar, MapPin, Award, Loader2, Home, ArrowLeft } from "lucide-react";
import Link from "next/link";

// Separate the inner component that uses useSearchParams to prevent Next.js build bail-outs
function VerifyContent() {
  const searchParams = useSearchParams();
  const rawData = searchParams.get("data");
  const paramTokenId = searchParams.get("tokenId");

  const [loading, setLoading] = useState(true);
  const [errorText, setErrorText] = useState("");
  const [verificationResult, setVerificationResult] = useState(null);

  useEffect(() => {
    if (!rawData && !paramTokenId) {
      setErrorText("No ticket verification payload provided in the query string. Please scan a valid NFTix ticket.");
      setLoading(false);
      return;
    }

    performVerification();
  }, [rawData, paramTokenId]);

  const performVerification = async () => {
    try {
      setLoading(true);
      setErrorText("");
      
      let ticketPayload;
      
      if (rawData) {
        // Parse ticket QR details from legacy double-encoded JSON payload
        ticketPayload = JSON.parse(rawData);
      } else {
        // Parse ticket QR details from clean high-contrast query parameters
        ticketPayload = {
          tokenId: parseInt(paramTokenId),
          ownerAddress: searchParams.get("owner"),
          eventId: parseInt(searchParams.get("eventId")),
          isVip: searchParams.get("isVip") === "1" || searchParams.get("isVip") === "true",
          signature: searchParams.get("sig")
        };
      }
      
      if (!ticketPayload.tokenId || !ticketPayload.ownerAddress || ticketPayload.eventId === undefined || !ticketPayload.signature) {
        throw new Error("Invalid ticket metadata formatting. The payload structure is incomplete.");
      }

      // Hit our backend validator endpoint directly through the Next.js API proxy
      const res = await axios.post("/api/tickets/verify-check-in", ticketPayload);

      if (res.data.success) {
        setVerificationResult({
          isValid: true,
          tokenId: ticketPayload.tokenId,
          ownerAddress: ticketPayload.ownerAddress,
          eventId: ticketPayload.eventId,
          isVip: ticketPayload.isVip,
          eventName: ticketPayload.eventName || getEventNameFallback(ticketPayload.eventId),
          eventDate: ticketPayload.eventDate || Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 30,
          venue: ticketPayload.venue || "Official Venue Partner",
          recoveredSigner: res.data.recoveredSigner
        });
      } else {
        setVerificationResult({
          isValid: false,
          error: res.data.error || "Cryptographic signature recovered did not match the official NFTix platform keys."
        });
      }
    } catch (err) {
      console.error(err);
      setVerificationResult({
        isValid: false,
        error: err.message || "Failed to decode ticket QR code payload. Ensure it represents an authentic NFTix pass."
      });
    } finally {
      setLoading(false);
    }
  };

  const getEventNameFallback = (eventId) => {
    if (eventId === 1) return "Nebula Music Festival 2026";
    if (eventId === 2) return "Global Web3 Developer Summit";
    return "Vaporwave Synth Symphony";
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
        <Loader2 className="h-12 w-12 text-cyber-cyan animate-spin" />
        <span className="text-sm font-bold text-gray-400 font-mono animate-pulse">Running Cryptographic Verification Check...</span>
      </div>
    );
  }

  if (errorText) {
    return (
      <div className="glass-panel border-red-500/35 bg-red-950/20 max-w-md mx-auto p-6 md:p-8 rounded-3xl text-center space-y-6 animate-scaleUp">
        <ShieldAlert className="h-16 w-16 text-cyber-pink mx-auto animate-bounce" />
        <div className="space-y-2">
          <h2 className="text-xl font-black text-white uppercase tracking-wider">Verification Error</h2>
          <p className="text-xs text-gray-400 leading-relaxed">{errorText}</p>
        </div>
        <Link href="/" className="block">
          <button className="w-full btn-gradient-purple py-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2">
            <Home className="h-4 w-4" /> Exit to Homepage
          </button>
        </Link>
      </div>
    );
  }

  const isVip = verificationResult.isVip;

  return (
    <div className="max-w-md mx-auto animate-scaleUp">
      {verificationResult.isValid ? (
        /* TICKET VERIFIED AUTHENTIC - SUCCESS SCREEN */
        <div className={`glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden bg-[#0d091a]/90 flex flex-col gap-6 shadow-cyan-glow border ${
          isVip ? "border-amber-500/40 shadow-purple-glow" : "border-cyber-cyan/35"
        }`}>
          {/* VIP top ribbon styling */}
          {isVip && (
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-amber-400 via-purple-600 to-pink-500"></div>
          )}

          {/* Verification Badge stamp */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-cyber-emerald/10 border-2 border-cyber-emerald/50 flex items-center justify-center text-cyber-emerald shadow-emerald-glow animate-pulse">
              <ShieldCheck className="h-9 w-9" />
            </div>
            
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase text-cyber-emerald bg-cyber-emerald/10 border border-cyber-emerald/30 px-3 py-1 rounded-full tracking-widest block font-mono">
                Verified Authentic
              </span>
              <h1 className="text-2xl font-black text-white pt-2">Ticket Authenticity Confirmed</h1>
              <p className="text-xs text-gray-400 max-w-xs leading-normal">
                Cryptographic verification checked offline signature bounds and confirmed official platform issuance.
              </p>
            </div>
          </div>

          {/* Ticket pass visual mockup stub */}
          <div className="bg-cyber-dark/40 border border-cyber-border/80 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-start border-b border-cyber-border/40 pb-3">
              <div>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                  isVip 
                    ? "bg-amber-400/20 text-amber-300 border border-amber-500/20" 
                    : "bg-cyber-cyan/20 text-cyber-cyan border border-cyber-cyan/20"
                }`}>
                  {isVip ? "VIP Tier Pass" : "General Admission"}
                </span>
                <h3 className="text-lg font-black text-white pt-1.5 leading-snug">{verificationResult.eventName}</h3>
              </div>
              <span className="text-[10px] font-mono text-gray-500">Token ID: #{verificationResult.tokenId}</span>
            </div>

            {/* Time / Venue */}
            <div className="grid grid-cols-1 gap-2 text-xs text-gray-300">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-cyber-purple shrink-0" />
                <span>{formatDate(verificationResult.eventDate)}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-cyber-purple shrink-0 animate-pulse" />
                <span className="line-clamp-1">{verificationResult.venue}</span>
              </div>
            </div>

            {/* Owner address details */}
            <div className="space-y-1 pt-2 border-t border-cyber-border/40 text-xs">
              <span className="text-[9px] text-gray-500 font-bold uppercase block tracking-wider">Owner Wallet Address</span>
              <div className="font-mono text-[10px] text-cyber-cyan bg-cyber-dark/60 p-2 rounded border border-cyber-border/60 break-all leading-tight">
                {verificationResult.ownerAddress}
              </div>
            </div>

            {/* Proof keys */}
            <div className="space-y-1 text-xs">
              <span className="text-[9px] text-gray-500 font-bold uppercase block tracking-wider">Cryptographic recovered signer</span>
              <div className="font-mono text-[10px] text-gray-400 break-all leading-tight">
                {verificationResult.recoveredSigner}
              </div>
            </div>
          </div>

          <div className="text-center text-[10px] text-gray-500 italic leading-snug px-4">
            This ticket represents a secure non-fungible asset (ERC-721) minted on the Sepolia Test Network under contract security guidelines.
          </div>

          {/* Return triggers */}
          <Link href="/" className="block">
            <button className="w-full btn-gradient flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold text-white">
              <ArrowLeft className="h-4 w-4" /> Return to Homepage
            </button>
          </Link>
        </div>
      ) : (
        /* TICKET VERIFICATION FAILED - ACCESS DENIED */
        <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden bg-[#0d091a]/95 flex flex-col gap-6 shadow-pink-glow border border-cyber-pink/35 text-center">
          <div className="w-16 h-16 rounded-full bg-cyber-pink/15 border-2 border-cyber-pink/50 flex items-center justify-center mx-auto text-cyber-pink shadow-pink-glow animate-bounce">
            <ShieldAlert className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-black uppercase text-cyber-pink bg-cyber-pink/10 border border-cyber-pink/30 px-3 py-1 rounded-full tracking-widest block font-mono">
              Access Refused
            </span>
            <h1 className="text-2xl font-black text-white pt-2">Security Alert: Counterfeit!</h1>
            <p className="text-xs text-gray-400 leading-normal px-2">
              Warning: Cryptographic signature checks failed. The scanned ticket payload is either forged, duplicate, or missing appropriate issuance credentials.
            </p>
          </div>

          {verificationResult.error && (
            <div className="text-xs text-cyber-pink bg-cyber-pink/10 border border-cyber-pink/20 p-4 rounded-xl font-mono leading-tight max-h-[120px] overflow-y-auto">
              Verification Failure Logs: {verificationResult.error}
            </div>
          )}

          <div className="text-xs text-gray-500 leading-normal bg-cyber-dark/40 border border-cyber-border/40 p-4 rounded-xl text-left space-y-1">
            <span className="font-bold text-white block">Security Guidelines:</span>
            <span className="block">• Do not buy tickets outside the official secondary marketplace.</span>
            <span className="block">• Screen recordings and screenshots are blocked from entry check-ins.</span>
          </div>

          <Link href="/" className="block">
            <button className="w-full btn-gradient-purple py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2">
              <Home className="h-4 w-4" /> Return to NFTix Home
            </button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="min-h-screen py-16 px-4 flex items-center justify-center grid-bg relative">
      {/* Background glow glows */}
      <div className="absolute top-1/4 left-1/4 h-[300px] w-[300px] rounded-full bg-cyber-purple/5 blur-[120px] pointer-events-none"></div>
      
      {/* Suspense wrapper binds search params correctly for SSR */}
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-10 w-10 text-cyber-cyan animate-spin" />
          <span className="text-xs font-bold text-gray-400 font-mono animate-pulse">Initializing Gatehand Scanner Context...</span>
        </div>
      }>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
