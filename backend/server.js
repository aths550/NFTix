const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { validateAddress, errorHandler } = require("./middleware/security");
const eventRoutes = require("./routes/events");
const ticketRoutes = require("./routes/tickets");
const organizerRoutes = require("./routes/organizer");

const app = express();
const PORT = process.env.PORT || 5001;

// Global Middleware
app.use(cors({
  origin: "*", // Allow all origins for dev simplicity
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-user-address"]
}));
app.use(express.json());

// Apply global validation middleware
app.use(validateAddress);

// Routes
app.use("/api/events", eventRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/organizer", organizerRoutes);

// Base Route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to the NFTix Decentralized Ticket Engine API!",
    status: "online",
    version: "1.0.0",
    networksSupported: ["Ethereum Sepolia Testnet", "Hardhat Localhost"]
  });
});

// Central Error Handling Middleware
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 NFTix Decentralized API Engine running on http://localhost:${PORT}`);
});
