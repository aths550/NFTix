const { ethers } = require("ethers");

/**
 * Validates Ethereum addresses.
 */
function validateAddress(req, res, next) {
  const address = req.headers["x-user-address"] || req.body.ownerAddress || req.query.address;
  
  if (address) {
    try {
      // Normalize address
      req.userAddress = ethers.getAddress(address);
    } catch (e) {
      return res.status(400).json({ error: "Invalid Ethereum address format" });
    }
  }
  next();
}

/**
 * General Error handler for Express routes.
 */
function errorHandler(err, req, res, next) {
  console.error("Unhandled Backend Error:", err.stack);
  res.status(500).json({
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "development" ? err.message : "Something went wrong on our end"
  });
}

module.exports = {
  validateAddress,
  errorHandler
};
