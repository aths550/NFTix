const express = require("express");
const router = express.Router();

/**
 * @route GET /api/organizer/analytics/:address
 * @desc Get aggregated event booking metrics and check-in logs for an organizer wallet
 */
router.get("/analytics/:address", (req, res) => {
  const { address } = req.params;

  if (!address) {
    return res.status(400).json({ error: "Organizer wallet address is required" });
  }

  // Simulate premium metrics for mock events associated with this organizer
  const mockAnalytics = {
    organizerAddress: address,
    summary: {
      totalEventsCreated: 3,
      totalTicketsSold: 45,
      totalRevenueEth: "0.45",
      scanRatePercentage: 88, // percentage of checked in tickets
      activeAttendees: 39,
      unsoldTickets: 1255
    },
    revenueByEvent: [
      { eventName: "Nebula Music Festival 2026", primarySales: "0.12", resaleRoyalties: "0.006", total: "0.126" },
      { eventName: "Global Web3 Developer Summit", primarySales: "0.24", resaleRoyalties: "0.012", total: "0.252" },
      { eventName: "Vaporwave Synth Symphony", primarySales: "0.09", resaleRoyalties: "0.000", total: "0.090" }
    ],
    recentCheckIns: [
      {
        tokenId: 104,
        eventName: "Nebula Music Festival 2026",
        attendeeAddress: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
        isVip: true,
        scannedTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
        status: "APPROVED"
      },
      {
        tokenId: 108,
        eventName: "Nebula Music Festival 2026",
        attendeeAddress: "0x15d34AAf54a67C6890253f90282d09d12A5786C1",
        isVip: false,
        scannedTime: new Date(Date.now() - 1000 * 60 * 42).toISOString(), // 42 mins ago
        status: "APPROVED"
      },
      {
        tokenId: 201,
        eventName: "Global Web3 Developer Summit",
        attendeeAddress: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
        isVip: true,
        scannedTime: new Date(Date.now() - 1000 * 60 * 125).toISOString(), // 2 hours ago
        status: "APPROVED"
      }
    ],
    attendeeList: [
      { name: "Alex Rivers", address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906", ticketsBought: 2, status: "Checked In" },
      { name: "Devon Chen", address: "0x15d34AAf54a67C6890253f90282d09d12A5786C1", ticketsBought: 1, status: "Checked In" },
      { name: "Sophia Brooks", address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", ticketsBought: 3, status: "Pending" },
      { name: "Nolan Vance", address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", ticketsBought: 1, status: "Checked In" }
    ]
  };

  res.json(mockAnalytics);
});

module.exports = router;
