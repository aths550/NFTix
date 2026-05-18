"use client";

import { useState } from "react";
import { ethers } from "ethers";
import { useWeb3 } from "../context/Web3Context";

export function useNFTix() {
  const { contract, updateBalance } = useWeb3();
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState(null);
  const [txHash, setTxHash] = useState(null);

  const clearTxState = () => {
    setTxLoading(false);
    setTxError(null);
    setTxHash(null);
  };

  /**
   * Wrapper to execute smart contract write transactions safely
   */
  const executeTransaction = async (contractMethod, ...args) => {
    if (!contract) {
      throw new Error("Web3 provider not initialized. Please connect your MetaMask wallet.");
    }
    
    setTxLoading(true);
    setTxError(null);
    setTxHash(null);

    try {
      // Execute the contract transaction
      const tx = await contractMethod(...args);
      setTxHash(tx.hash);
      
      console.log(`Transaction submitted: ${tx.hash}. Waiting for confirmation...`);
      const receipt = await tx.wait();
      console.log("Transaction confirmed successfully:", receipt);

      // Instantly trigger a MetaMask balance update
      await updateBalance();
      
      setTxLoading(false);
      return receipt;
    } catch (err) {
      console.error("Smart Contract transaction failed:", err);
      
      // Extract readable Solidity revert reasons
      let readableError = "Transaction failed or was rejected by user.";
      if (err.reason) {
        readableError = `Solidity Revert: ${err.reason}`;
      } else if (err.data && err.data.message) {
        readableError = err.data.message;
      } else if (err.message) {
        if (err.message.includes("user rejected action")) {
          readableError = "Transaction cancelled in MetaMask.";
        } else {
          readableError = err.message;
        }
      }
      
      setTxError(readableError);
      setTxLoading(false);
      throw new Error(readableError);
    }
  };

  /**
   * CREATE EVENT ON BLOCKCHAIN
   */
  const createEventOnChain = async (
    name,
    description,
    venue,
    dateTimeTimestamp,
    ticketPriceWei,
    maxTickets,
    bannerUri,
    transferable,
    allowResale,
    maxResaleMarkupPercentage,
    vipPriceWei,
    maxVipTickets
  ) => {
    return executeTransaction(
      contract.createEvent,
      name,
      description,
      venue,
      dateTimeTimestamp,
      ticketPriceWei,
      maxTickets,
      bannerUri,
      transferable,
      allowResale,
      maxResaleMarkupPercentage,
      vipPriceWei,
      maxVipTickets
    );
  };

  /**
   * PRIMARY TICKET PURCHASE (MINTING)
   */
  const buyTicketOnChain = async (eventId, isVip, ipfsTokenUri, priceWei) => {
    return executeTransaction(
      contract.purchaseTicket,
      eventId,
      isVip,
      ipfsTokenUri,
      { value: priceWei }
    );
  };

  /**
   * LIST TICKET FOR RESALE
   */
  const listTicketOnChain = async (tokenId, priceWei) => {
    return executeTransaction(
      contract.listTicketForResale,
      tokenId,
      priceWei
    );
  };

  /**
   * BUY A RESALE TICKET FROM SECONDARY MARKET
   */
  const buyResaleTicketOnChain = async (tokenId, priceWei) => {
    return executeTransaction(
      contract.buyResaleTicket,
      tokenId,
      { value: priceWei }
    );
  };

  /**
   * CANCEL ACTIVE RESALE LISTING
   */
  const cancelResaleOnChain = async (tokenId) => {
    return executeTransaction(
      contract.cancelResaleListing,
      tokenId
    );
  };

  /**
   * CHECK IN TICKET & MINT SBT ATTENDANCE BADGE
   */
  const checkInTicketOnChain = async (tokenId, badgeIpfsUri) => {
    return executeTransaction(
      contract.checkInTicket,
      tokenId,
      badgeIpfsUri
    );
  };

  /**
   * WITHDRAW ACCUMULATED TICKET SALES & ROYALTIES
   */
  const withdrawFundsOnChain = async () => {
    return executeTransaction(
      contract.withdrawOrganizerFunds
    );
  };

  return {
    txLoading,
    txError,
    txHash,
    clearTxState,
    createEventOnChain,
    buyTicketOnChain,
    listTicketOnChain,
    buyResaleTicketOnChain,
    cancelResaleOnChain,
    checkInTicketOnChain,
    withdrawFundsOnChain
  };
}
