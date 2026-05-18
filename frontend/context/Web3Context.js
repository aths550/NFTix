"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import contractAddress from "../utils/contractAddress.json";
import NFTixABI from "../utils/NFTixABI.json";

const Web3Context = createContext();

const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111 in hex
const SEPOLIA_RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com"; // public Sepolia endpoint

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState("0");
  const [chainId, setChainId] = useState(null);
  const [isSepolia, setIsSepolia] = useState(false);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check if wallet is connected initially
  useEffect(() => {
    checkWalletConnected();
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      }
    };
  }, []);

  // Update balance and contract instance when account or network changes
  useEffect(() => {
    if (account && chainId) {
      updateBalance();
      initContract();
    }
  }, [account, chainId]);

  const handleAccountsChanged = (accounts) => {
    if (accounts.length > 0) {
      setAccount(accounts[0]);
    } else {
      setAccount(null);
      setBalance("0");
      setContract(null);
    }
  };

  const handleChainChanged = (hexChainId) => {
    setChainId(hexChainId);
    setIsSepolia(hexChainId === SEPOLIA_CHAIN_ID);
    // Hardhat test chain is 0x539 (1337)
    if (hexChainId !== SEPOLIA_CHAIN_ID && hexChainId !== "0x539") {
      setError("Please switch your wallet to the Ethereum Sepolia Testnet");
    } else {
      setError(null);
    }
  };

  const checkWalletConnected = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_accounts", []);
        const network = await provider.getNetwork();
        
        const hexChain = "0x" + network.chainId.toString(16);
        setChainId(hexChain);
        setIsSepolia(hexChain === SEPOLIA_CHAIN_ID || hexChain === "0x539");

        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      } catch (err) {
        console.error("Error checking wallet connection:", err);
      }
    }
  };

  const connectWallet = async () => {
    setLoading(true);
    setError(null);
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        const network = await provider.getNetwork();
        
        const hexChain = "0x" + network.chainId.toString(16);
        setChainId(hexChain);
        setIsSepolia(hexChain === SEPOLIA_CHAIN_ID || hexChain === "0x539");
        setAccount(accounts[0]);

        // Auto-trigger network switch if not on Sepolia or local chain
        if (hexChain !== SEPOLIA_CHAIN_ID && hexChain !== "0x539") {
          await switchToSepolia();
        }

        setLoading(false);
        return accounts[0];
      } catch (err) {
        console.error("Wallet connection failed:", err);
        setError(err.message || "MetaMask connection failed");
        setLoading(false);
      }
    } else {
      setError("MetaMask is not installed. Please download MetaMask extension.");
      setLoading(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setBalance("0");
    setContract(null);
    setError(null);
  };

  const switchToSepolia = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: SEPOLIA_CHAIN_ID }],
        });
      } catch (switchError) {
        // This error code indicates that the chain has not been added to MetaMask.
        if (switchError.code === 4902) {
          try {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: SEPOLIA_CHAIN_ID,
                  chainName: "Sepolia Test Network",
                  nativeCurrency: {
                    name: "Sepolia Ether",
                    symbol: "SEP",
                    decimals: 18,
                  },
                  rpcUrls: [SEPOLIA_RPC_URL],
                  blockExplorerUrls: ["https://sepolia.etherscan.io"],
                },
              ],
            });
          } catch (addError) {
            console.error("Failed to add Sepolia network:", addError);
            setError("Failed to add Sepolia network to MetaMask");
          }
        } else {
          console.error("Failed to switch to Sepolia network:", switchError);
          setError("Failed to switch network. Please change manually in MetaMask.");
        }
      }
    }
  };

  const updateBalance = async () => {
    if (typeof window !== "undefined" && window.ethereum && account) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const bal = await provider.getBalance(account);
        setBalance(parseFloat(ethers.formatEther(bal)).toFixed(4));
      } catch (err) {
        console.error("Error fetching balance:", err);
      }
    }
  };

  const initContract = async () => {
    if (typeof window !== "undefined" && window.ethereum && account) {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        
        // Instantiate using deployed contract config
        const nftixContract = new ethers.Contract(
          contractAddress.address,
          NFTixABI,
          signer
        );
        setContract(nftixContract);
      } catch (err) {
        console.error("Contract initialization failed:", err);
      }
    }
  };

  return (
    <Web3Context.Provider
      value={{
        account,
        balance,
        chainId,
        isSepolia,
        contract,
        contractAddress: contractAddress.address,
        loading,
        error,
        connectWallet,
        disconnectWallet,
        switchToSepolia,
        updateBalance
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  return useContext(Web3Context);
}
