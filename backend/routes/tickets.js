const express = require("express");
const router = express.Router();
const { ethers } = require("ethers");
const { uploadJSONToIPFS } = require("../config/pinata");
require("dotenv").config();

// Standard test private key for local development fallback (Hardhat Account #9)
const DEV_SIGNER_KEY = "df57089febbacf7ba0bc227dafb75a0c8d41dba85b2f24b55c3279b1959f401f";
const SIGNER_PRIVATE_KEY = process.env.BACKEND_PRIVATE_KEY || DEV_SIGNER_KEY;

// Create the backend signer wallet
const signerWallet = new ethers.Wallet(SIGNER_PRIVATE_KEY);
console.log(`🔒 Cryptographic QR Signer Address active: ${signerWallet.address}`);

// Keep a local in-memory store for active ticket check-ins
let ticketCheckInLogs = [];

/**
 * @route POST /api/tickets/mint-metadata
 * @desc Compiles ticket metadata and uploads it to IPFS, returning the token URI
 */
router.post("/mint-metadata", async (req, res) => {
  try {
    const { eventName, eventDate, venue, ticketId, ownerAddress, isVip, eventId } = req.body;

    if (!eventName || !eventDate || !venue || !ownerAddress || eventId === undefined) {
      return res.status(400).json({ error: "Missing required ticket metadata fields" });
    }

    // Build the ERC-721 Metadata JSON structure
    const ticketMetadata = {
      name: `NFTix Ticket #${ticketId} - ${eventName}`,
      description: `Official decentralized entry pass for ${eventName}. Verified on-chain via NFTix.`,
      image: isVip 
        ? "https://gateway.pinata.cloud/ipfs/QmVIPTicketDigitalAssetDesignMockupImageForTestingPurpleGold"
        : "https://gateway.pinata.cloud/ipfs/QmRegularTicketDigitalAssetDesignMockupImageForTestingAquaCyan",
      attributes: [
        { trait_type: "Event Name", value: eventName },
        { trait_type: "Venue", value: venue },
        { trait_type: "Event Date", value: new Date(eventDate * 1000).toLocaleDateString() },
        { trait_type: "Ticket Tier", value: isVip ? "VIP Pass" : "General Admission" },
        { trait_type: "Ticket ID", value: String(ticketId) },
        { trait_type: "Event ID", value: String(eventId) },
        { trait_type: "Initial Owner", value: ownerAddress }
      ]
    };

    const uploadResult = await uploadJSONToIPFS(ticketMetadata, `ticket_nft_metadata_${eventId}_${Date.now()}`);

    res.json({
      success: true,
      ipfsUrl: uploadResult.ipfsUrl,
      cid: uploadResult.cid
    });
  } catch (error) {
    console.error("Error creating ticket metadata:", error);
    res.status(500).json({ error: "Failed to generate ticket metadata", details: error.message });
  }
});

/**
 * @route POST /api/tickets/generate-qr
 * @desc Generates a secure, cryptographically signed QR code verification string
 */
router.post("/generate-qr", async (req, res) => {
  try {
    const { tokenId, ownerAddress, eventId, isVip } = req.body;

    if (tokenId === undefined || !ownerAddress || eventId === undefined || isVip === undefined) {
      return res.status(400).json({ error: "Missing parameters for secure QR generation" });
    }

    // Hash the parameters together following a strict Solidity-compatible packed schema
    const messageHash = ethers.solidityPackedKeccak256(
      ["uint256", "address", "uint256", "bool"],
      [parseInt(tokenId), ownerAddress, parseInt(eventId), isVip]
    );

    // Sign the message hash using the backend private key
    const signature = await signerWallet.signMessage(ethers.getBytes(messageHash));

    // Compile secure URL payload
    const verificationPayload = {
      tokenId: parseInt(tokenId),
      ownerAddress,
      eventId: parseInt(eventId),
      isVip,
      signature,
      signer: signerWallet.address
    };

    res.json({
      success: true,
      verificationPayload,
      qrString: JSON.stringify(verificationPayload)
    });
  } catch (error) {
    console.error("Error generating secure QR code payload:", error);
    res.status(500).json({ error: "Failed to create secure QR code payload" });
  }
});

/**
 * @route POST /api/tickets/verify-check-in
 * @desc Verifies the cryptographic QR scanner payload and records entry
 */
router.post("/verify-check-in", async (req, res) => {
  try {
    const { tokenId, ownerAddress, eventId, isVip, signature } = req.body;

    if (tokenId === undefined || !ownerAddress || eventId === undefined || isVip === undefined || !signature) {
      return res.status(400).json({ error: "Invalid QR scan structure" });
    }

    // Compute expected message hash
    const messageHash = ethers.solidityPackedKeccak256(
      ["uint256", "address", "uint256", "bool"],
      [parseInt(tokenId), ownerAddress, parseInt(eventId), isVip]
    );

    // Recover the wallet address that signed the message
    const recoveredAddress = ethers.verifyMessage(ethers.getBytes(messageHash), signature);

    // Check if the recovered address matches the authorized backend signer
    const isValid = recoveredAddress.toLowerCase() === signerWallet.address.toLowerCase();

    if (!isValid) {
      return res.json({
        success: false,
        error: "FORGED TICKET! Cryptographic signature verification failed."
      });
    }

    // Check if ticket was already scanned in backend cache
    const existingLog = ticketCheckInLogs.find(l => l.tokenId === parseInt(tokenId));
    if (existingLog) {
      return res.json({
        success: false,
        error: "DUPLICATE ENTRY! Ticket has already been scanned.",
        scannedAt: existingLog.scannedAt
      });
    }

    // Register check-in
    const checkInLog = {
      tokenId: parseInt(tokenId),
      ownerAddress,
      eventId: parseInt(eventId),
      isVip,
      scannedAt: new Date().toISOString()
    };
    ticketCheckInLogs.push(checkInLog);

    res.json({
      success: true,
      message: "Ticket Verified! Access Granted.",
      checkInLog
    });

  } catch (error) {
    console.error("Error verifying check-in:", error);
    res.status(500).json({ error: "Failed to verify check-in payload" });
  }
});

/**
 * @route GET /api/tickets/status/:tokenId
 * @desc Check the current backend check-in status of a ticket
 */
router.get("/status/:tokenId", (req, res) => {
  const log = ticketCheckInLogs.find(l => l.tokenId === parseInt(req.params.tokenId));
  res.json({
    tokenId: parseInt(req.params.tokenId),
    isScanned: !!log,
    scanDetails: log || null
  });
});

/**
 * @route GET /api/tickets/host-ip
 * @desc Query host machine's active network adapters to fetch local IP dynamically
 */
router.get("/host-ip", (req, res) => {
  const os = require("os");
  const networkInterfaces = os.networkInterfaces();
  let hostIp = "localhost";

  // First pass: prioritize physical WiFi/Ethernet adapters (en, wlan, eth)
  for (const interfaceName in networkInterfaces) {
    if (interfaceName.startsWith("en") || interfaceName.startsWith("wlan") || interfaceName.startsWith("eth")) {
      const interfaces = networkInterfaces[interfaceName];
      for (const iface of interfaces) {
        if (iface.family === "IPv4" && !iface.internal) {
          hostIp = iface.address;
          break;
        }
      }
    }
    if (hostIp !== "localhost") break;
  }

  // Second pass fallback: any other non-internal IPv4 adapter
  if (hostIp === "localhost") {
    for (const interfaceName in networkInterfaces) {
      const interfaces = networkInterfaces[interfaceName];
      for (const iface of interfaces) {
        if (iface.family === "IPv4" && !iface.internal) {
          hostIp = iface.address;
          break;
        }
      }
      if (hostIp !== "localhost") break;
    }
  }

  res.json({ hostIp });
});

/**
 * @route GET /api/tickets/tunnel-url
 * @desc Fetch active public ngrok tunnel URL from local ngrok API, or fallback to dynamic host IP
 */
router.get("/tunnel-url", async (req, res) => {
  const axios = require("axios");
  try {
    // Query local ngrok API
    const ngrokRes = await axios.get("http://127.0.0.1:4040/api/tunnels", { timeout: 800 });
    const tunnels = ngrokRes.data.tunnels;
    if (tunnels && tunnels.length > 0) {
      const httpsTunnel = tunnels.find(t => t.proto === "https");
      if (httpsTunnel) {
        return res.json({ tunnelUrl: httpsTunnel.public_url });
      }
    }
  } catch (err) {
    // ngrok offline
  }

  // Fallback to dynamic host IP
  const os = require("os");
  const networkInterfaces = os.networkInterfaces();
  let hostIp = "localhost";

  for (const interfaceName in networkInterfaces) {
    if (interfaceName.startsWith("en") || interfaceName.startsWith("wlan") || interfaceName.startsWith("eth")) {
      const interfaces = networkInterfaces[interfaceName];
      for (const iface of interfaces) {
        if (iface.family === "IPv4" && !iface.internal) {
          hostIp = iface.address;
          break;
        }
      }
    }
    if (hostIp !== "localhost") break;
  }

  res.json({ tunnelUrl: hostIp !== "localhost" ? `http://${hostIp}:3000` : "http://localhost:3000" });
});

module.exports = router;
