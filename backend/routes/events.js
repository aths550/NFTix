const express = require("express");
const router = express.Router();
const multer = require("multer");
const { uploadFileToIPFS, uploadJSONToIPFS } = require("../config/pinata");

const upload = multer({ storage: multer.memoryStorage() });

// In-memory event store (acts as an off-chain fast caching index)
let cachedEvents = [];

// Seed default premium mock events with categories
function seedMockEvents() {
  const futureDate1 = new Date();
  futureDate1.setDate(futureDate1.getDate() + 30);
  const futureDate2 = new Date();
  futureDate2.setDate(futureDate2.getDate() + 45);
  const futureDate3 = new Date();
  futureDate3.setDate(futureDate3.getDate() + 60);

  cachedEvents = [
    {
      id: 1,
      name: "Nebula Music Festival 2026",
      description: "An immersive audiovisual cosmic journey featuring electronic giants, virtual reality environments, and live hologram DJ sets in a stunning laser arena.",
      venue: "Hyperion Laser Dome, New York",
      dateTime: Math.floor(futureDate1.getTime() / 1000),
      ticketPrice: "0.01", // in ETH
      vipPrice: "0.025",
      maxTickets: 500,
      ticketsSold: 12,
      bannerUri: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 120,
      vipTicketsCount: 4,
      maxVipTickets: 50,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "music",
      country: "USA"
    },
    {
      id: 2,
      name: "Global Web3 Developer Summit",
      description: "The premier gathering for blockchain engineers, protocol designers, and dApp creators. Features workshops, panels, and an intense 48-hour hackathon.",
      venue: "Metropolitan Crypto Center, San Francisco",
      dateTime: Math.floor(futureDate2.getTime() / 1000),
      ticketPrice: "0.005",
      vipPrice: "0.015",
      maxTickets: 1000,
      ticketsSold: 8,
      bannerUri: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: false, // direct transfer locked for anti-scalping demo!
      maxResaleMarkupPercentage: 110,
      vipTicketsCount: 2,
      maxVipTickets: 100,
      organizer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      category: "broadcast",
      country: "USA"
    },
    {
      id: 3,
      name: "Vaporwave Synth Symphony",
      description: "A neon-soaked retro-futuristic audio tribute with dynamic retro wave aesthetics, live synthesizers, and premium digital collectibles for all attendees.",
      venue: "Retro Arcade Hall, Tokyo",
      dateTime: Math.floor(futureDate3.getTime() / 1000),
      ticketPrice: "0.008",
      vipPrice: "0", // No VIP for this event
      maxTickets: 300,
      ticketsSold: 25,
      bannerUri: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600&auto=format&fit=crop",
      allowResale: false, // resale locked to demo pure primary purchases!
      transferable: true,
      maxResaleMarkupPercentage: 100,
      vipTicketsCount: 0,
      maxVipTickets: 0,
      organizer: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
      category: "music",
      country: "Japan"
    }
  ];
}

seedMockEvents();

// Async dynamic fetcher to aggregate real-world categorized events (Sports, Comedy, Broadcasts, Music)
async function seedRealWorldEvents() {
  const futureDate = (days) => Math.floor((Date.now() + days * 24 * 60 * 60 * 1000) / 1000);

  const realEventsList = [
    {
      id: 4,
      name: "UEFA Champions League Final",
      description: "Witness the ultimate clash of Europe's top football giants live at Wembley Stadium. High intensity, historic atmosphere, and legendary goals.",
      venue: "Wembley Stadium, London, UK",
      dateTime: futureDate(40),
      ticketPrice: "0.0250",
      vipPrice: "0.0600",
      maxTickets: 900,
      ticketsSold: 48,
      bannerUri: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 130,
      vipTicketsCount: 0,
      maxVipTickets: 100,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "sports",
      country: "UK"
    },
    {
      id: 5,
      name: "Monaco Formula 1 Grand Prix",
      description: "Experience the glitz, glamour, and extreme high-speed racing through the narrow, twisting harbor streets of Monte Carlo at the iconic Monaco Grand Prix.",
      venue: "Circuit de Monaco, Monte Carlo",
      dateTime: futureDate(55),
      ticketPrice: "0.0350",
      vipPrice: "0.0850",
      maxTickets: 400,
      ticketsSold: 19,
      bannerUri: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 140,
      vipTicketsCount: 2,
      maxVipTickets: 40,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "sports",
      country: "Monaco"
    },
    {
      id: 6,
      name: "Kevin Hart: Acting My Age Arena Tour",
      description: "Get ready for a night of endless laughter with comedy superstar Kevin Hart as he brings his highly anticipated new stand-up show live to the arena.",
      venue: "The O2 Arena, London, UK",
      dateTime: futureDate(15),
      ticketPrice: "0.0080",
      vipPrice: "0.0180",
      maxTickets: 1200,
      ticketsSold: 110,
      bannerUri: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 120,
      vipTicketsCount: 0,
      maxVipTickets: 80,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "comedy",
      country: "UK"
    },
    {
      id: 7,
      name: "Dave Chappelle Live Standup",
      description: "An exclusive, intimate evening of unfiltered comedy and social commentary with the legendary stand-up pioneer Dave Chappelle at the historic Radio City Music Hall.",
      venue: "Radio City Music Hall, New York, USA",
      dateTime: futureDate(25),
      ticketPrice: "0.0120",
      vipPrice: "0.0240",
      maxTickets: 800,
      ticketsSold: 42,
      bannerUri: "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: false,
      maxResaleMarkupPercentage: 115,
      vipTicketsCount: 0,
      maxVipTickets: 50,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "comedy",
      country: "USA"
    },
    {
      id: 8,
      name: "Apple Keynote Special Event 2026",
      description: "Be the first to see the future of technology. Apple's flagship broadcast revealing the next generations of iOS, iPhones, and wearable AI integrations.",
      venue: "Steve Jobs Theater, Cupertino, CA",
      dateTime: futureDate(70),
      ticketPrice: "0.0040",
      vipPrice: "0.0120",
      maxTickets: 1000,
      ticketsSold: 25,
      bannerUri: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 110,
      vipTicketsCount: 0,
      maxVipTickets: 100,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "broadcast",
      country: "USA"
    },
    {
      id: 9,
      name: "League of Legends Worlds Finals",
      description: "Esports history in the making. The world's top two League of Legends teams battle it out live on stage at the Seoul Olympic Stadium for the ultimate Summoner's Cup.",
      venue: "Olympic Stadium, Seoul, South Korea",
      dateTime: futureDate(90),
      ticketPrice: "0.0100",
      vipPrice: "0.0250",
      maxTickets: 1500,
      ticketsSold: 198,
      bannerUri: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 120,
      vipTicketsCount: 5,
      maxVipTickets: 150,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "broadcast",
      country: "South Korea"
    },
    {
      id: 10,
      name: "Taylor Swift: The Eras Stadium Tour",
      description: "Experience the record-breaking stadium phenomenon live! A three-hour musical journey covering all eras of Taylor Swift's legendary catalog with high-fidelity acoustics.",
      venue: "SoFi Stadium, Los Angeles, CA",
      dateTime: futureDate(45),
      ticketPrice: "0.0220",
      vipPrice: "0.0550",
      maxTickets: 2500,
      ticketsSold: 512,
      bannerUri: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 130,
      vipTicketsCount: 12,
      maxVipTickets: 200,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "music",
      country: "USA"
    },
    {
      id: 11,
      name: "Coldplay: Music of the Spheres",
      description: "Witness the colorful, carbon-neutral stadium spectacle of Coldplay featuring LED wristbands, interactive lasers, and dynamic crowd sing-alongs of their greatest hits.",
      venue: "Estadio Azteca, Mexico City, MX",
      dateTime: futureDate(65),
      ticketPrice: "0.0150",
      vipPrice: "0.0350",
      maxTickets: 2000,
      ticketsSold: 120,
      bannerUri: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop",
      allowResale: true,
      transferable: true,
      maxResaleMarkupPercentage: 125,
      vipTicketsCount: 0,
      maxVipTickets: 100,
      organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      category: "music",
      country: "Mexico"
    }
  ];

  cachedEvents = [...cachedEvents, ...realEventsList];
}

seedRealWorldEvents();

/**
 * @route GET /api/events
 * @desc Get all events
 */
router.get("/", (req, res) => {
  const { country } = req.query;

  // On-demand dynamic generation for ANY country globally!
  if (country && country !== "Global") {
    const hasEvents = cachedEvents.some(e => e.country && e.country.toLowerCase() === country.toLowerCase());
    
    if (!hasEvents) {
      const futureDate = (days) => Math.floor((Date.now() + days * 24 * 60 * 60 * 1000) / 1000);
      let newId = cachedEvents.length + 100; // Unique offset

      // Regional State mapping for massive scale!
      const regionMap = {
        "India": ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "Gujarat", "Kerala", "Rajasthan"],
        "USA": ["California", "New York", "Texas", "Florida", "Illinois", "Nevada", "Washington"],
        "UK": ["England", "Scotland", "Wales", "Northern Ireland", "Greater London"],
        "Australia": ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia"],
        "Canada": ["Ontario", "Quebec", "British Columbia", "Alberta", "Nova Scotia"],
        "Brazil": ["São Paulo", "Rio de Janeiro", "Minas Gerais", "Bahia", "Paraná"],
        "Japan": ["Tokyo", "Osaka", "Kyoto", "Hokkaido", "Fukuoka"],
        "Germany": ["Bavaria", "Berlin", "North Rhine-Westphalia", "Hesse", "Saxony"],
        "Mexico": ["Mexico City", "Jalisco", "Nuevo León", "Quintana Roo", "Puebla"],
        "France": ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes", "Nouvelle-Aquitaine"],
        "South Korea": ["Seoul", "Busan", "Incheon", "Daegu", "Jeju Island"]
      };

      // Fallback generic regions if the country isn't in our curated map above
      const defaultRegions = ["Capital Region", "Northern Province", "Southern District", "Eastern Region", "Western State", "Central Province"];
      const states = regionMap[country] || defaultRegions;

      const dynamicEvents = [];

      // Generate one premium unique event per state!
      states.forEach((stateName, index) => {
        const catIndex = index % 4;
        
        if (catIndex === 0) {
          dynamicEvents.push({
            id: newId++,
            name: `${stateName} Music Festival`,
            description: `The biggest annual music and arts festival in ${stateName}, ${country}, featuring top global artists and incredible local talent live on multiple stages.`,
            venue: `Central Park, ${stateName}`,
            dateTime: futureDate(15 + index * 5),
            ticketPrice: "0.0150",
            vipPrice: "0.0400",
            maxTickets: 1000,
            ticketsSold: Math.floor(Math.random() * 200),
            bannerUri: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=600&auto=format&fit=crop",
            allowResale: true,
            transferable: true,
            maxResaleMarkupPercentage: 120,
            vipTicketsCount: 10,
            maxVipTickets: 100,
            organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
            category: "music",
            country: country
          });
        } else if (catIndex === 1) {
          dynamicEvents.push({
            id: newId++,
            name: `Global Tech Summit: ${stateName} Edition`,
            description: `Join thousands of developers, founders, and investors at the premier technology and Web3 conference in ${stateName}, ${country}.`,
            venue: `Grand Convention Center, ${stateName}`,
            dateTime: futureDate(25 + index * 5),
            ticketPrice: "0.0080",
            vipPrice: "0.0200",
            maxTickets: 800,
            ticketsSold: Math.floor(Math.random() * 100),
            bannerUri: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=600&auto=format&fit=crop",
            allowResale: true,
            transferable: true,
            maxResaleMarkupPercentage: 110,
            vipTicketsCount: 5,
            maxVipTickets: 80,
            organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
            category: "broadcast",
            country: country
          });
        } else if (catIndex === 2) {
          dynamicEvents.push({
            id: newId++,
            name: `${stateName} Championship Finals`,
            description: `Witness the thrilling conclusion to the regional sports championship live in ${stateName}. Experience the roar of the crowd in ${country}!`,
            venue: `Royal Arena, ${stateName}`,
            dateTime: futureDate(35 + index * 5),
            ticketPrice: "0.0200",
            vipPrice: "0.0500",
            maxTickets: 1500,
            ticketsSold: Math.floor(Math.random() * 500),
            bannerUri: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=600&auto=format&fit=crop",
            allowResale: true,
            transferable: true,
            maxResaleMarkupPercentage: 130,
            vipTicketsCount: 20,
            maxVipTickets: 150,
            organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
            category: "sports",
            country: country
          });
        } else {
          dynamicEvents.push({
            id: newId++,
            name: `${stateName} Comedy Night Live`,
            description: `Get ready for endless laughter with world-renowned stand-up comedians bringing their highly anticipated new show live to ${stateName}, ${country}.`,
            venue: `Comedy Club, ${stateName}`,
            dateTime: futureDate(45 + index * 5),
            ticketPrice: "0.0100",
            vipPrice: "0.0250",
            maxTickets: 500,
            ticketsSold: Math.floor(Math.random() * 150),
            bannerUri: "https://images.unsplash.com/photo-1585647347483-22b66260dfff?q=80&w=600&auto=format&fit=crop",
            allowResale: true,
            transferable: true,
            maxResaleMarkupPercentage: 115,
            vipTicketsCount: 2,
            maxVipTickets: 50,
            organizer: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
            category: "comedy",
            country: country
          });
        }
      });

      cachedEvents = [...cachedEvents, ...dynamicEvents];
      console.log(`🌍 Dynamically generated ${dynamicEvents.length} regional state events for: ${country}`);
    }
  }

  res.json(cachedEvents);
});

/**
 * @route GET /api/events/:id
 * @desc Get event details by ID
 */
router.get("/:id", (req, res) => {
  const event = cachedEvents.find(e => e.id == req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }
  res.json(event);
});

/**
 * @route POST /api/events
 * @desc Create new event and upload assets to IPFS
 */
router.post("/", upload.single("banner"), async (req, res) => {
  try {
    const {
      name,
      description,
      venue,
      dateTime,
      ticketPrice,
      maxTickets,
      transferable,
      allowResale,
      maxResaleMarkupPercentage,
      vipPrice,
      maxVipTickets,
      organizer
    } = req.body;

    if (!name || !venue || !dateTime || !ticketPrice || !maxTickets || !organizer) {
      return res.status(400).json({ error: "Missing required event fields" });
    }

    let bannerUrl = "https://gateway.pinata.cloud/ipfs/QmDefaultEventBannerPlaceholderHash123456789";
    
    // Upload banner to IPFS if provided
    if (req.file) {
      const uploadResult = await uploadFileToIPFS(
        req.file.buffer,
        `${name.replace(/\s+/g, "_")}_banner_${Date.now()}`,
        req.file.mimetype
      );
      bannerUrl = uploadResult.ipfsUrl;
    }

    // Upload Event Metadata JSON to IPFS
    const eventMetadata = {
      name,
      description,
      venue,
      dateTime: parseInt(dateTime),
      ticketPrice,
      maxTickets: parseInt(maxTickets),
      bannerUrl,
      vipPrice: vipPrice || "0",
      maxVipTickets: parseInt(maxVipTickets) || 0,
      allowResale: allowResale === "true",
      transferable: transferable === "true"
    };

    const ipfsMetadata = await uploadJSONToIPFS(eventMetadata, `event_metadata_${name.replace(/\s+/g, "_")}_${Date.now()}`);

    // Create the cached event structure
    const newEvent = {
      id: cachedEvents.length + 1,
      name,
      description,
      venue,
      dateTime: parseInt(dateTime),
      ticketPrice,
      vipPrice: vipPrice || "0",
      maxTickets: parseInt(maxTickets),
      ticketsSold: 0,
      bannerUri: bannerUrl,
      ipfsMetadataUri: ipfsMetadata.ipfsUrl,
      allowResale: allowResale === "true",
      transferable: transferable === "true",
      maxResaleMarkupPercentage: parseInt(maxResaleMarkupPercentage) || 100,
      vipTicketsCount: 0,
      maxVipTickets: parseInt(maxVipTickets) || 0,
      organizer
    };

    // Cache the event
    cachedEvents.push(newEvent);

    res.status(201).json({
      message: "Event registered and metadata pinned to IPFS!",
      event: newEvent,
      ipfsMetadataUrl: ipfsMetadata.ipfsUrl
    });

  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ error: "Failed to create event", details: error.message });
  }
});

/**
 * @route POST /api/events/:id/sell
 * @desc Record a ticket purchase transaction (updating cached count)
 */
router.post("/:id/sell", (req, res) => {
  const { isVip } = req.body;
  const event = cachedEvents.find(e => e.id == req.params.id);
  if (!event) {
    return res.status(404).json({ error: "Event not found" });
  }

  if (isVip) {
    event.vipTicketsCount = (event.vipTicketsCount || 0) + 1;
  } else {
    event.ticketsSold = (event.ticketsSold || 0) + 1;
  }

  res.json({ message: "Sales metrics successfully cached", event });
});

module.exports = router;
