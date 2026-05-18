"use client";

import React, { useState } from "react";
import axios from "axios";
import Scanner from "../../components/Scanner";
import { useWeb3 } from "../../context/Web3Context";
import { useNFTix } from "../../hooks/useNFTix";
import { ShieldCheck, ShieldAlert, Loader2, Sparkles, Award, Camera, RefreshCw } from "lucide-react";

export default function ScannerPage() {
  const { account, isSepolia } = useWeb3();
  const { checkInTicketOnChain, txLoading, txError } = useNFTix();

  const [scanResult, setScanResult] = useState(null);
  const [checkingSignature, setCheckingSignature] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [blockchainVerifySuccess, setBlockchainVerifySuccess] = useState(false);

  const VERIFY_API_URL = "/api/tickets/verify-check-in";

  const handleScanSuccess = async (qrString) => {
    // Avoid double-checking if already processing
    if (checkingSignature || scanResult) return;

    setCheckingSignature(true);
    setErrorMessage("");
    setBlockchainVerifySuccess(false);

    try {
      // Parse QR code payload
      const payload = JSON.parse(qrString);
      
      if (!payload.tokenId || !payload.ownerAddress || payload.eventId === undefined || !payload.signature) {
        throw new Error("Invalid QR Code structure. Forged ticket pass detected.");
      }

      // 1. hit Express API to cryptographically recover the signature
      const res = await axios.post(VERIFY_API_URL, payload);

      if (res.data.success) {
        setScanResult({
          isValid: true,
          tokenId: payload.tokenId,
          ownerAddress: payload.ownerAddress,
          eventId: payload.eventId,
          isVip: payload.isVip,
          message: res.data.message
        });
      } else {
        setScanResult({
          isValid: false,
          error: res.data.error || "Verification failed."
        });
      }

    } catch (err) {
      console.error(err);
      setScanResult({
        isValid: false,
        error: err.message || "Failed to decode ticket QR code."
      });
    } finally {
      setCheckingSignature(false);
    }
  };

  const handleBlockchainCheckIn = async () => {
    if (!account) {
      alert("Please connect your wallet first.");
      return;
    }
    if (!isSepolia) {
      alert("Please connect to Ethereum Sepolia to record check-in.");
      return;
    }

    try {
      // Compile mock metadata IPFS for Attendance badge
      const badgeIpfsMock = `ipfs://QmAttendanceBadgeForTokenID${scanResult.tokenId}EventID${scanResult.eventId}Hash`;
      
      // Call Ethers smart contract function
      await checkInTicketOnChain(scanResult.tokenId, badgeIpfsMock);

      setBlockchainVerifySuccess(true);
      alert("Ticket scanned on-chain! Soulbound attendance badge minted to guest wallet!");
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetScanner = () => {
    setScanResult(null);
    setBlockchainVerifySuccess(false);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen py-16 px-4 max-w-4xl mx-auto space-y-10 relative">
      {/* Title */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-1.5 bg-cyber-cyan/15 border border-cyber-cyan/30 px-3 py-1 rounded-full text-[10px] font-bold text-cyber-cyan uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5" /> Gate Guardian System
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          QR Entry Ticket Scanner
        </h1>
        <p className="text-sm text-gray-400 max-w-xl mx-auto">
          Scan attendee ticket passes at the venue door. The scanner recovers cryptographic platform signatures offline or online to verify ticket authenticity in milliseconds.
        </p>
      </div>

      {checkingSignature && (
        <div className="glass-panel border-cyber-cyan/40 bg-cyber-cyan/10 p-4 rounded-2xl flex items-center justify-center gap-3 max-w-md mx-auto animate-pulse text-xs text-cyber-cyan font-bold font-mono">
          <Loader2 className="h-4 w-4 animate-spin" /> Verifying cryptographically signed QR...
        </div>
      )}

      {/* Screen contents */}
      {!scanResult ? (
        <div className="space-y-6">
          <Scanner onScanSuccess={handleScanSuccess} />
        </div>
      ) : (
        /* SCAN RESULT MODAL PANEL */
        <div className="glass-panel max-w-md mx-auto p-6 md:p-8 rounded-3xl space-y-6 animate-scaleUp text-center bg-[#0d091a]/85 shadow-cyan-glow border-cyber-cyan/30">
          
          {scanResult.isValid ? (
            /* ACCESS GRANTED */
            <div className="space-y-6">
              <div className="w-16 h-16 rounded-full bg-cyber-emerald/10 border border-cyber-emerald/35 flex items-center justify-center mx-auto text-cyber-emerald shadow-emerald-glow animate-pulse">
                <ShieldCheck className="h-10 w-10" />
              </div>
              
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase text-cyber-emerald bg-cyber-emerald/10 border border-cyber-emerald/25 px-2.5 py-0.5 rounded tracking-widest font-mono">
                  Access Approved
                </span>
                <h3 className="text-xl font-black text-white">Ticket Verified Authentic!</h3>
                <p className="text-xs text-gray-400 leading-tight">
                  Cryptographic verification recovered the official platform key. Ownership validated successfully.
                </p>
              </div>

              {/* Ticket Details summary */}
              <div className="text-xs text-gray-400 bg-cyber-dark/40 border border-cyber-border p-4 rounded-2xl space-y-1.5 text-left">
                <div className="flex justify-between">
                  <span>Token ID:</span>
                  <span className="font-bold text-white font-mono">#{scanResult.tokenId}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tier level:</span>
                  <span className={`font-bold uppercase ${scanResult.isVip ? "text-amber-300" : "text-cyber-cyan"}`}>
                    {scanResult.isVip ? "VIP Pass" : "General Entry"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Guest Wallet:</span>
                  <span className="font-bold text-white font-mono break-all max-w-[180px] text-right">
                    {scanResult.ownerAddress.substring(0, 6)}...{scanResult.ownerAddress.substring(scanResult.ownerAddress.length - 4)}
                  </span>
                </div>
              </div>

              {/* Blockchain checkpoint Sweep & SBT Badge Minting */}
              {!blockchainVerifySuccess ? (
                <div className="space-y-3">
                  <button
                    onClick={handleBlockchainCheckIn}
                    disabled={txLoading}
                    className="w-full btn-gradient flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-black text-white"
                  >
                    {txLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-white" /> Broadcasting to Sepolia...
                      </>
                    ) : (
                      <>
                        <Award className="h-4 w-4 animate-bounce" /> Check In & Mint Soulbound Badge
                      </>
                    )}
                  </button>
                  {txError && (
                    <div className="text-[10px] text-red-400 font-mono leading-tight bg-red-950/20 p-2.5 rounded-xl border border-red-500/25">
                      {txError}
                    </div>
                  )}
                  <span className="text-[9px] text-gray-500 block leading-tight">
                    Broadcasting stamps the ticket pass as 'USED' on-chain to prevent double entry, and automatically rewards the attendee with a memory NFT.
                  </span>
                </div>
              ) : (
                <div className="bg-cyber-emerald/10 border border-cyber-emerald/30 p-3 rounded-2xl text-[11px] font-bold text-cyber-emerald flex items-center justify-center gap-1.5 shadow-emerald-glow">
                  <Award className="h-4 w-4 animate-spin" /> Attendance Soulbound NFT Minted to Attendee!
                </div>
              )}

            </div>
          ) : (
            /* ACCESS DENIED */
            <div className="space-y-6">
              <div className="w-16 h-16 rounded-full bg-cyber-pink/10 border border-cyber-pink/35 flex items-center justify-center mx-auto text-cyber-pink shadow-pink-glow animate-bounce">
                <ShieldAlert className="h-10 w-10" />
              </div>
              
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase text-cyber-pink bg-cyber-pink/10 border border-cyber-pink/25 px-2.5 py-0.5 rounded tracking-widest font-mono">
                  Access Denied
                </span>
                <h3 className="text-xl font-black text-white">FORGED OR DUPLICATE TICKET!</h3>
                <p className="text-xs text-gray-400 leading-tight">
                  Security Warning: The scanned code payload contains invalid cryptographic signatures or represents duplicate entry checks.
                </p>
              </div>

              {scanResult.error && (
                <div className="text-xs text-cyber-pink bg-cyber-pink/10 border border-cyber-pink/20 p-4 rounded-2xl font-mono leading-tight">
                  Error Detail: {scanResult.error}
                </div>
              )}
            </div>
          )}

          {/* Reset button */}
          <button
            onClick={handleResetScanner}
            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-cyber-card border border-cyber-border py-2 text-xs font-bold text-white hover:border-cyber-cyan transition duration-200"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Restart Scanner Viewport
          </button>
        </div>
      )}
    </div>
  );
}
