const axios = require("axios");
const FormData = require("form-data");
require("dotenv").config();

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_API_KEY = process.env.PINATA_SECRET_API_KEY;
const PINATA_JWT = process.env.PINATA_JWT;

const hasPinataKeys = (PINATA_API_KEY && PINATA_SECRET_API_KEY) || PINATA_JWT;

if (!hasPinataKeys) {
  console.log("⚠️ Pinata API keys are missing. Backend will operate in MOCK IPFS mode for local testing.");
}

/**
 * Uploads a file buffer directly to Pinata IPFS.
 * Falls back to a simulated IPFS URI if keys are missing.
 */
async function uploadFileToIPFS(fileBuffer, fileName, mimeType) {
  if (!hasPinataKeys) {
    // Generate a simulated IPFS CID for offline convenience
    const mockCid = "Qm" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    console.log(`[MOCK IPFS] Uploaded file '${fileName}' -> ipfs://${mockCid}`);
    return {
      success: true,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockCid}`,
      cid: mockCid
    };
  }

  try {
    const formData = new FormData();
    formData.append("file", fileBuffer, {
      filename: fileName,
      contentType: mimeType,
    });

    const metadata = JSON.stringify({
      name: fileName,
    });
    formData.append("pinataMetadata", metadata);

    const options = JSON.stringify({
      cidVersion: 0,
    });
    formData.append("pinataOptions", options);

    const response = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", formData, {
      maxBodyLength: "Infinity",
      headers: {
        ...formData.getHeaders(),
        Authorization: `Bearer ${PINATA_JWT}`
      },
    });

    return {
      success: true,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      cid: response.data.IpfsHash
    };
  } catch (error) {
    console.error("Error uploading file to Pinata IPFS:", error.response ? error.response.data : error.message);
    throw new Error("Failed to upload file to IPFS");
  }
}

/**
 * Uploads JSON metadata directly to Pinata IPFS.
 */
async function uploadJSONToIPFS(jsonBody, metadataName) {
  if (!hasPinataKeys) {
    const mockCid = "QmJson" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    console.log(`[MOCK IPFS] Uploaded JSON '${metadataName}' -> ipfs://${mockCid}`);
    return {
      success: true,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${mockCid}`,
      cid: mockCid
    };
  }

  try {
    const data = JSON.stringify({
      pinataContent: jsonBody,
      pinataMetadata: {
        name: metadataName,
      },
    });

    const response = await axios.post("https://api.pinata.cloud/pinning/pinJSONToIPFS", data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${PINATA_JWT}`
      },
    });

    return {
      success: true,
      ipfsUrl: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`,
      cid: response.data.IpfsHash
    };
  } catch (error) {
    console.error("Error uploading JSON to Pinata IPFS:", error.response ? error.response.data : error.message);
    throw new Error("Failed to upload JSON to IPFS");
  }
}

module.exports = {
  uploadFileToIPFS,
  uploadJSONToIPFS,
  isMockMode: !hasPinataKeys
};
