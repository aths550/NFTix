"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MapPin, Ticket } from "lucide-react";
import { motion } from "framer-motion";

export default function EventCard({ event }) {
  // Format epoch timestamp into readable date
  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="glass-panel rounded-2xl overflow-hidden glass-panel-hover flex flex-col h-full bg-[#0a0514]/40"
    >
      {/* Event Banner */}
      <div className="relative h-48 w-full bg-gradient-to-br from-cyber-purple/20 to-cyber-cyan/15 overflow-hidden">
        {/* We can use Unsplash fallback if the IPFS banner is a dummy/placeholder */}
        <img
          src={
            event.bannerUri && event.bannerUri.startsWith("http") && !event.bannerUri.includes("QmNebula") && !event.bannerUri.includes("QmWeb3") && !event.bannerUri.includes("QmSynth")
              ? event.bannerUri
              : event.id === 1
              ? "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&auto=format&fit=crop"
              : event.id === 2
              ? "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop"
              : "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop"
          }
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
        />
        
        {/* Price Tag badge */}
        <div className="absolute top-4 right-4 bg-cyber-dark/80 backdrop-blur-md border border-cyber-cyan/35 px-3 py-1 rounded-xl shadow-cyan-glow">
          <span className="text-xs font-black text-cyber-cyan font-mono">{event.ticketPrice} ETH</span>
        </div>

        {/* Transferability indicator */}
        <div className="absolute top-4 left-4 bg-cyber-dark/80 backdrop-blur-md border border-cyber-border px-2 py-0.5 rounded-lg">
          <span className={`text-[10px] font-bold ${event.transferable ? "text-cyber-emerald" : "text-cyber-pink"}`}>
            {event.transferable ? "P2P Open" : "Anti-Scalp Lock"}
          </span>
        </div>
      </div>

      {/* Card Details */}
      <div className="p-6 flex flex-col flex-grow justify-between gap-4">
        <div className="space-y-2">
          <h3 className="text-lg font-extrabold text-white line-clamp-1 hover:text-cyber-cyan transition duration-200">
            {event.name}
          </h3>
          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
            {event.description}
          </p>
        </div>

        <div className="space-y-2 pt-2 border-t border-cyber-border/40">
          {/* Calendar Date */}
          <div className="flex items-center gap-2 text-xs text-gray-300">
            <Calendar className="h-3.5 w-3.5 text-cyber-purple" />
            <span>{formatDate(event.dateTime)}</span>
          </div>

          {/* Location Venue */}
          <div className="flex items-center gap-2 text-xs text-gray-300">
            <MapPin className="h-3.5 w-3.5 text-cyber-purple animate-pulse" />
            <span className="line-clamp-1">{event.venue}</span>
          </div>
        </div>

        {/* Action Button */}
        <Link href={`/events/${event.id}`} className="w-full">
          <button className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white bg-cyber-card border border-cyber-border hover:border-cyber-cyan hover:shadow-cyan-glow transition-all duration-300">
            <Ticket className="h-3.5 w-3.5 text-cyber-cyan" /> View Passes
          </button>
        </Link>
      </div>
    </motion.div>
  );
}
