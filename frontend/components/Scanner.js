"use client";

import React, { useEffect, useState } from "react";
import { Camera, RefreshCw, AlertCircle } from "lucide-react";

export default function Scanner({ onScanSuccess, onScanError }) {
  const [scannerInstance, setScannerInstance] = useState(null);
  const [cameraPermission, setCameraPermission] = useState("pending");
  const [errorText, setErrorText] = useState("");

  const SCANNER_ELEMENT_ID = "qr-reader-container";

  useEffect(() => {
    // Dynamically load client-side library to prevent Next.js SSR compiler failures
    import("html5-qrcode").then((module) => {
      const Html5QrcodeScanner = module.Html5QrcodeScanner;
      
      const scanner = new Html5QrcodeScanner(
        SCANNER_ELEMENT_ID,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true,
          supportedScanTypes: [module.Html5QrcodeSupportedScanTypes.SCAN_TYPE_CAMERA]
        },
        /* verbose= */ false
      );

      scanner.render(
        (decodedText) => {
          console.log("QR Scan Success:", decodedText);
          onScanSuccess(decodedText);
        },
        (error) => {
          // Keep logging silent to avoid excessive loop logs in terminal
          if (onScanError) onScanError(error);
        }
      );

      setScannerInstance(scanner);
      setCameraPermission("granted");
    }).catch((err) => {
      console.error("Failed to load html5-qrcode library:", err);
      setCameraPermission("denied");
      setErrorText("Camera libraries could not be loaded. Please ensure camera access is allowed.");
    });

    return () => {
      if (scannerInstance) {
        scannerInstance.clear().catch((err) => console.warn("Failed to clear QR scanner on unmount:", err));
      }
    };
  }, []);

  const handleRestart = () => {
    window.location.reload();
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      {/* Scanner viewfinder box wrapper */}
      <div className="glass-panel border-cyber-cyan/35 rounded-3xl overflow-hidden relative shadow-cyan-glow bg-[#0d091a]/60 p-4 md:p-6">
        <div className="absolute top-4 left-4 flex items-center gap-1.5 bg-cyber-dark/80 px-2 py-0.5 rounded border border-cyber-cyan/30 text-[10px] font-mono text-cyber-cyan font-bold uppercase tracking-wider animate-pulse">
          <Camera className="h-3 w-3" /> Cam Viewport
        </div>
        
        {/* VIEWPORT MOUNT ELEMENT */}
        <div 
          id={SCANNER_ELEMENT_ID} 
          className="w-full rounded-2xl overflow-hidden bg-black/40 min-h-[300px] border border-cyber-border text-white [&_video]:rounded-2xl [&_button]:bg-cyber-purple [&_button]:border [&_button]:border-cyber-purple [&_button]:rounded-xl [&_button]:px-4 [&_button]:py-2 [&_button]:text-xs [&_button]:font-bold [&_button]:mt-4 [&_button]:text-white [&_select]:bg-cyber-card [&_select]:border [&_select]:border-cyber-border [&_select]:rounded-lg [&_select]:text-xs [&_select]:px-2 [&_select]:py-1"
        >
          {cameraPermission === "pending" && (
            <div className="flex flex-col items-center justify-center min-h-[300px] space-y-2 p-4 text-center">
              <RefreshCw className="h-8 w-8 text-cyber-cyan animate-spin" />
              <span className="text-sm font-bold text-gray-300">Requesting device camera access...</span>
            </div>
          )}
          
          {cameraPermission === "denied" && (
            <div className="flex flex-col items-center justify-center min-h-[300px] space-y-3 p-6 text-center">
              <AlertCircle className="h-8 w-8 text-cyber-pink animate-bounce" />
              <span className="text-sm font-bold text-cyber-pink">{errorText}</span>
              <button 
                onClick={handleRestart}
                className="btn-gradient-purple px-4 py-2 rounded-xl text-xs font-bold text-white mt-2"
              >
                Retry Camera Access
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="text-center text-[10px] text-gray-500 font-medium">
        Ensure the ticket QR code is completely visible within the camera viewfinder guidelines.
      </div>
    </div>
  );
}
