"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { Search, Radio, SlidersHorizontal, Loader } from "lucide-react";
import EventCard from "../../components/EventCard";
import { useWeb3 } from "../../context/Web3Context";
const allCountries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Côte d'Ivoire", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Holy See", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Palestine State", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "UK", "USA", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

export default function EventsPage() {
  const { contract } = useWeb3();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterCountry, setFilterCountry] = useState("Global");

  const BACKEND_URL = "/api/events";

  // Full bulletproof fallback data
  const fallbackEvents = [
    {
      id: 1,
      name: "Nebula Music Festival 2026",
      description: "An immersive audiovisual cosmic journey featuring electronic giants, virtual reality environments, and live hologram DJ sets in a stunning laser arena.",
      venue: "Hyperion Laser Dome, New York",
      dateTime: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 30,
      ticketPrice: "0.01",
      vipPrice: "0.025",
      maxTickets: 500,
      ticketsSold: 12,
      bannerUri: "https://gateway.pinata.cloud/ipfs/QmNebulaDemoImagePlaceholderForTestingPurposeOnly12345",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 120,
      vipTicketsCount: 4,
      maxVipTickets: 50,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"
    },
    {
      id: 2,
      name: "Global Web3 Developer Summit",
      description: "The premier gathering for blockchain engineers, protocol designers, and dApp creators. Features workshops, panels, and an intense 48-hour hackathon.",
      venue: "Metropolitan Crypto Center, San Francisco",
      dateTime: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 45,
      ticketPrice: "0.005",
      vipPrice: "0.015",
      maxTickets: 1000,
      ticketsSold: 8,
      bannerUri: "https://gateway.pinata.cloud/ipfs/QmWeb3SummitDemoImagePlaceholderForTestingPurposeOnly54321",
      allowResale: true,
      transferable: false,
      maxResaleMarkupPercentage: 110,
      vipTicketsCount: 2,
      maxVipTickets: 100,
      organizer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    },
    {
      id: 3,
      name: "Vaporwave Synth Symphony",
      description: "A neon-soaked retro-futuristic audio tribute with dynamic retro wave aesthetics, live synthesizers, and premium digital collectibles for all attendees.",
      venue: "Retro Arcade Hall, Tokyo",
      dateTime: Math.floor(new Date().getTime() / 1000) + 3600 * 24 * 60,
      ticketPrice: "0.008",
      vipPrice: "0",
      maxTickets: 300,
      ticketsSold: 25,
      bannerUri: "https://gateway.pinata.cloud/ipfs/QmSynthSymphonyDemoImagePlaceholderForTestingPurposeOnly999",
      allowResale: false,
      transferable: true,
      maxResaleMarkupPercentage: 100,
      vipTicketsCount: 0,
      maxVipTickets: 0,
      organizer: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC"
    }
  ];

  useEffect(() => {
    fetchEvents();
  }, [filterCountry]);

  useEffect(() => {
    if (contract) {
      const handleEventCreated = (eventId, organizer, name, ticketPrice, maxTickets) => {
        console.log("🔔 Real-time event listing detected on-chain:", name);
        fetchEvents();
      };
      
      contract.on("EventCreated", handleEventCreated);
      
      return () => {
        contract.off("EventCreated", handleEventCreated);
      };
    }
  }, [contract]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}?country=${encodeURIComponent(filterCountry)}`);
      if (response.data && response.data.length > 0) {
        setEvents(response.data);
      } else {
        setEvents(fallbackEvents);
      }
    } catch (error) {
      console.warn("Backend unavailable. Initializing Web3 Marketplace in Sandbox Mode.");
      setEvents(fallbackEvents);
    } finally {
      setLoading(false);
    }
  };

  // Filter and search logic
  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          event.venue.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Country logic mapping: compare event.country explicitly, fallback if not set to global.
    const matchesCountry = filterCountry === "Global" || event.country === filterCountry;
    
    if (!matchesCountry) return false;
    
    if (filterCategory === "all") return matchesSearch;
    if (filterCategory === "p2p-locked") return matchesSearch && !event.transferable;
    if (filterCategory === "vip-offered") return matchesSearch && parseFloat(event.vipPrice) > 0;
    
    // Dynamic categories mapping
    if (filterCategory === "broadcast") return matchesSearch && event.category === "broadcast";
    if (filterCategory === "comedy") return matchesSearch && event.category === "comedy";
    if (filterCategory === "sports") return matchesSearch && event.category === "sports";
    if (filterCategory === "music") return matchesSearch && event.category === "music";
    
    return matchesSearch;
  });

  return (
    <div className="min-h-screen py-16 px-4 max-w-7xl mx-auto space-y-10 relative">
      {/* Title block */}
      <div className="space-y-4 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 bg-cyber-cyan/15 border border-cyber-cyan/30 px-3 py-1 rounded-full text-[10px] font-bold text-cyber-cyan uppercase tracking-wider">
          <Radio className="h-3 w-3 animate-pulse" /> Active Smart Contracts
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">
          Primary NFT Event Marketplace
        </h1>
        <p className="text-sm text-gray-400 max-w-xl">
          Deploy and buy tamper-proof event passes minted as secure ERC-721 NFT digital assets directly on Ethereum Sepolia.
        </p>
      </div>

      {/* Filters & Search Header */}
      <div className="flex flex-col xl:flex-row gap-4 items-center justify-between bg-cyber-card border border-cyber-border rounded-3xl p-4 md:p-6 shadow-purple-glow">
        <div className="flex flex-col sm:flex-row gap-4 w-full xl:max-w-xl">
          {/* Search */}
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events by title or venue..."
              className="w-full bg-cyber-dark/85 border border-cyber-border/80 rounded-2xl pl-12 pr-4 py-3 text-sm focus:border-cyber-cyan focus:shadow-cyan-glow outline-none text-white transition duration-300"
            />
          </div>
          
          {/* Country Search */}
          <div className="relative w-full sm:w-auto">
            <input
              type="text"
              list="country-list"
              value={filterCountry === "Global" ? "" : filterCountry}
              onChange={(e) => setFilterCountry(e.target.value || "Global")}
              placeholder="🌎 Search Country..."
              className="w-full sm:w-48 bg-cyber-dark/85 border border-cyber-border/80 rounded-2xl px-4 py-3 text-sm focus:border-cyber-cyan focus:shadow-cyan-glow outline-none text-white transition duration-300 placeholder:text-gray-500"
            />
            <datalist id="country-list">
              <option value="Global">Global Map</option>
              {allCountries.map((country) => (
                <option key={country} value={country} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Filter categories */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <SlidersHorizontal className="h-4 w-4 text-gray-500 hidden md:block" />
          
          <button
            onClick={() => setFilterCategory("all")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "all"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            All Passes
          </button>

          <button
            onClick={() => setFilterCategory("broadcast")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "broadcast"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            Broadcasts
          </button>

          <button
            onClick={() => setFilterCategory("comedy")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "comedy"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            Comedy
          </button>

          <button
            onClick={() => setFilterCategory("sports")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "sports"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            Sports
          </button>

          <button
            onClick={() => setFilterCategory("music")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "music"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            Music
          </button>
          
          <button
            onClick={() => setFilterCategory("p2p-locked")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "p2p-locked"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            Anti-Scalp
          </button>

          <button
            onClick={() => setFilterCategory("vip-offered")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition duration-200 border whitespace-nowrap ${
              filterCategory === "vip-offered"
                ? "bg-cyber-purple/20 text-cyber-cyan border-cyber-cyan/45 shadow-cyan-glow"
                : "bg-cyber-dark border-cyber-border text-gray-400 hover:text-white"
            }`}
          >
            VIP Offers
          </button>
        </div>
      </div>

      {/* Loading view */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-4">
          <Loader className="h-10 w-10 text-cyber-cyan animate-spin" />
          <span className="text-sm font-bold text-gray-400">Loading blockchain indexing cache...</span>
        </div>
      ) : (
        <>
          {/* Card list */}
          {filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="glass-panel text-center py-20 rounded-3xl border-dashed">
              <span className="text-sm font-bold text-gray-400 block">No matching events discovered.</span>
              <button 
                onClick={() => { setSearchQuery(""); setFilterCategory("all"); }}
                className="mt-4 text-xs font-bold text-cyber-cyan hover:underline"
              >
                Clear Search & Filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
