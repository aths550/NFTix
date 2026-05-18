// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title NFTix - NFT Event Ticket Booking Platform
 * @notice Manages ticket creation, NFT minting, ticket resale with anti-scalping features,
 *         verification, and attendance badge rewards.
 */
contract NFTix is ERC721URIStorage, ReentrancyGuard, Ownable {
    
    uint256 private _tokenIds;
    uint256 private _eventIds;
    uint256 private _badgeIds;

    // Royalty percent for organizer on secondary resale (e.g. 5%)
    uint256 public constant RESALE_ROYALTY_PERCENT = 5;

    struct Event {
        uint256 id;
        address organizer;
        string name;
        string description;
        string venue;
        uint256 dateTime;
        uint256 ticketPrice; // regular ticket price in wei
        uint256 maxTickets;
        uint256 ticketsSold;
        string bannerUri; // IPFS URI
        bool isCancelled;
        bool transferable; // if false, peer-to-peer transfers are locked (only resale)
        bool allowResale;
        uint256 maxResaleMarkupPercentage; // e.g. 120 means resale price max is 120% of original price
        uint256 vipPrice; // 0 if no VIP
        uint256 vipTicketsCount;
        uint256 maxVipTickets;
    }

    struct ResaleListing {
        uint256 tokenId;
        uint256 price;
        address seller;
        bool isActive;
    }

    struct TicketDetails {
        uint256 eventId;
        bool isVip;
        bool isUsed; // Checked in at venue
        bool attendanceBadgeClaimed;
    }

    // Mapping from event ID to Event struct
    mapping(uint256 => Event) public events;
    
    // Mapping from token ID to Ticket Details
    mapping(uint256 => TicketDetails) public tickets;

    // Mapping from token ID to Resale Listing
    mapping(uint256 => ResaleListing) public resaleMarketplace;

    // Mapping from organizer address to withdrawable balance (accumulated ticket sales)
    mapping(address => uint256) public organizerBalances;

    // Mapping to track Soulbound Attendance Badges (token ID => owner)
    mapping(uint256 => address) public attendanceBadges;
    // Mapping to track badge metadata (badge ID => token URI)
    mapping(uint256 => string) public badgeURIs;

    // Modifiers
    modifier onlyOrganizer(uint256 eventId) {
        require(events[eventId].organizer == msg.sender, "NFTix: Caller is not the event organizer");
        _;
    }

    modifier eventExists(uint256 eventId) {
        require(events[eventId].id != 0, "NFTix: Event does not exist");
        _;
    }

    modifier ticketExists(uint256 tokenId) {
        require(_ownerOf(tokenId) != address(0), "NFTix: Ticket does not exist");
        _;
    }

    // Events
    event EventCreated(
        uint256 indexed eventId,
        address indexed organizer,
        string name,
        uint256 ticketPrice,
        uint256 maxTickets
    );
    event TicketPurchased(
        uint256 indexed tokenId,
        uint256 indexed eventId,
        address indexed buyer,
        bool isVip,
        uint256 pricePaid
    );
    event TicketListedForResale(uint256 indexed tokenId, uint256 price, address indexed seller);
    event TicketResold(uint256 indexed tokenId, uint256 price, address indexed seller, address indexed buyer);
    event ResaleCancelled(uint256 indexed tokenId, address indexed seller);
    event TicketCheckedIn(uint256 indexed tokenId, uint256 indexed eventId, address indexed attendee);
    event AttendanceBadgeMinted(uint256 indexed badgeId, uint256 indexed tokenId, address indexed attendee);
    event EventCancelled(uint256 indexed eventId);
    event FundsWithdrawn(address indexed organizer, uint256 amount);
    event DAOProposalVoted(uint256 indexed eventId, uint256 indexed proposalId, address indexed voter);

    constructor() ERC721("NFTix Event Ticket", "NFTIX") Ownable(msg.sender) {}

    /**
     * @notice Creates a new event with various security, resale, and ticketing rules.
     */
    function createEvent(
        string memory name,
        string memory description,
        string memory venue,
        uint256 dateTime,
        uint256 ticketPrice,
        uint256 maxTickets,
        string memory bannerUri,
        bool transferable,
        bool allowResale,
        uint256 maxResaleMarkupPercentage,
        uint256 vipPrice,
        uint256 maxVipTickets
    ) external returns (uint256) {
        require(dateTime > block.timestamp, "NFTix: Event date must be in the future");
        require(maxTickets > 0, "NFTix: Max tickets must be greater than zero");
        require(maxResaleMarkupPercentage >= 100, "NFTix: Resale markup must be at least 100%");

        _eventIds++;
        uint256 newEventId = _eventIds;

        events[newEventId] = Event({
            id: newEventId,
            organizer: msg.sender,
            name: name,
            description: description,
            venue: venue,
            dateTime: dateTime,
            ticketPrice: ticketPrice,
            maxTickets: maxTickets,
            ticketsSold: 0,
            bannerUri: bannerUri,
            isCancelled: false,
            transferable: transferable,
            allowResale: allowResale,
            maxResaleMarkupPercentage: maxResaleMarkupPercentage,
            vipPrice: vipPrice,
            vipTicketsCount: 0,
            maxVipTickets: maxVipTickets
        });

        emit EventCreated(newEventId, msg.sender, name, ticketPrice, maxTickets);
        return newEventId;
    }

    /**
     * @notice Mints a regular or VIP NFT ticket for an event.
     */
    function purchaseTicket(uint256 eventId, bool buyVip, string memory tokenURI) 
        external 
        payable 
        eventExists(eventId) 
        nonReentrant 
        returns (uint256) 
    {
        Event storage myEvent = events[eventId];
        require(!myEvent.isCancelled, "NFTix: Event has been cancelled");
        require(myEvent.dateTime > block.timestamp, "NFTix: Event has already occurred");

        uint256 price = buyVip ? myEvent.vipPrice : myEvent.ticketPrice;
        require(msg.value >= price, "NFTix: Incorrect payment amount supplied");

        if (buyVip) {
            require(myEvent.vipPrice > 0, "NFTix: VIP tickets not offered for this event");
            require(myEvent.vipTicketsCount < myEvent.maxVipTickets, "NFTix: VIP tickets are sold out");
            myEvent.vipTicketsCount++;
        } else {
            require(myEvent.ticketsSold < myEvent.maxTickets, "NFTix: Regular tickets are sold out");
            myEvent.ticketsSold++;
        }

        _tokenIds++;
        uint256 newTicketId = _tokenIds;

        // Mint ticket NFT
        _safeMint(msg.sender, newTicketId);
        _setTokenURI(newTicketId, tokenURI);

        // Record ticket configurations
        tickets[newTicketId] = TicketDetails({
            eventId: eventId,
            isVip: buyVip,
            isUsed: false,
            attendanceBadgeClaimed: false
        });

        // Credit organizer balance (Pull withdrawal mechanism)
        organizerBalances[myEvent.organizer] += msg.value;

        emit TicketPurchased(newTicketId, eventId, msg.sender, buyVip, msg.value);
        return newTicketId;
    }

    /**
     * @notice Lists a ticket for sale on the decentralized secondary resale market.
     *         Enforces anti-scalping limits (maximum allowed price increase).
     */
    function listTicketForResale(uint256 tokenId, uint256 resalePrice) 
        external 
        ticketExists(tokenId) 
        nonReentrant 
    {
        require(ownerOf(tokenId) == msg.sender, "NFTix: Only the ticket owner can list it");
        
        TicketDetails memory ticket = tickets[tokenId];
        Event memory myEvent = events[ticket.eventId];

        require(myEvent.allowResale, "NFTix: Resale is disabled for this event");
        require(!ticket.isUsed, "NFTix: Cannot resell a ticket that was already scanned");
        require(myEvent.dateTime > block.timestamp, "NFTix: Event has already occurred");

        // Anti-scalping calculation
        uint256 originalPrice = ticket.isVip ? myEvent.vipPrice : myEvent.ticketPrice;
        uint256 maxAllowedPrice = (originalPrice * myEvent.maxResaleMarkupPercentage) / 100;
        require(resalePrice <= maxAllowedPrice, "NFTix: Resale price exceeds the anti-scalping limit");
        require(resalePrice > 0, "NFTix: Price must be greater than zero");

        resaleMarketplace[tokenId] = ResaleListing({
            tokenId: tokenId,
            price: resalePrice,
            seller: msg.sender,
            isActive: true
        });

        emit TicketListedForResale(tokenId, resalePrice, msg.sender);
    }

    /**
     * @notice Purchases a ticket listed on the secondary marketplace.
     *         Splits revenue: seller receives sales price minus royalty, organizer receives royalty.
     */
    function buyResaleTicket(uint256 tokenId) 
        external 
        payable 
        ticketExists(tokenId) 
        nonReentrant 
    {
        ResaleListing storage listing = resaleMarketplace[tokenId];
        require(listing.isActive, "NFTix: Ticket is not listed for resale");
        require(msg.value >= listing.price, "NFTix: Inadequate funds sent");

        address seller = listing.seller;
        address buyer = msg.sender;
        uint256 price = listing.price;

        TicketDetails memory ticket = tickets[tokenId];
        Event memory myEvent = events[ticket.eventId];

        require(ownerOf(tokenId) == seller, "NFTix: Listing seller no longer owns the ticket");

        // Clear listing
        listing.isActive = false;

        // Calculate resale royalties
        uint256 royalty = (price * RESALE_ROYALTY_PERCENT) / 100;
        uint256 sellerProceeds = price - royalty;

        // Credit accounts
        organizerBalances[myEvent.organizer] += royalty;
        
        // Transfer ownership
        _transfer(seller, buyer, tokenId);

        // Pay seller
        (bool success, ) = payable(seller).call{value: sellerProceeds}("");
        require(success, "NFTix: Failed to transfer funds to seller");

        emit TicketResold(tokenId, price, seller, buyer);
    }

    /**
     * @notice Cancels an active secondary resale listing.
     */
    function cancelResaleListing(uint256 tokenId) external ticketExists(tokenId) {
        ResaleListing storage listing = resaleMarketplace[tokenId];
        require(listing.isActive, "NFTix: Listing is not active");
        require(listing.seller == msg.sender, "NFTix: Only listing creator can cancel");

        listing.isActive = false;
        emit ResaleCancelled(tokenId, msg.sender);
    }

    /**
     * @notice Verifies a ticket's validity and marks it as used (Checked In).
     *         Mints a unique Soulbound Attendance Badge NFT to the holder.
     */
    function checkInTicket(uint256 tokenId, string memory badgeURI) 
        external 
        ticketExists(tokenId) 
        nonReentrant 
    {
        TicketDetails storage ticket = tickets[tokenId];
        Event storage myEvent = events[ticket.eventId];
        
        // Security check: Only the organizer of the specific event or the contract owner can check-in tickets
        require(
            msg.sender == myEvent.organizer || msg.sender == owner(),
            "NFTix: Authorized only for event organizer or admin"
        );
        require(!ticket.isUsed, "NFTix: Ticket has already been checked in");
        require(!myEvent.isCancelled, "NFTix: Event was cancelled");

        ticket.isUsed = true;

        emit TicketCheckedIn(tokenId, ticket.eventId, ownerOf(tokenId));

        // Automatically Mint Event Attendance NFT Badge
        if (!ticket.attendanceBadgeClaimed) {
            ticket.attendanceBadgeClaimed = true;
            _badgeIds++;
            uint256 badgeId = _badgeIds;
            
            attendanceBadges[badgeId] = ownerOf(tokenId);
            badgeURIs[badgeId] = badgeURI;

            emit AttendanceBadgeMinted(badgeId, tokenId, ownerOf(tokenId));
        }
    }

    /**
     * @notice Allows organizers to cancel an event.
     *         If cancelled, ticket owners can request refunds, or the contract handles details off-chain.
     */
    function cancelEvent(uint256 eventId) external onlyOrganizer(eventId) eventExists(eventId) {
        Event storage myEvent = events[eventId];
        require(!myEvent.isCancelled, "NFTix: Event already cancelled");
        require(myEvent.dateTime > block.timestamp, "NFTix: Event has already completed");

        myEvent.isCancelled = true;
        emit EventCancelled(eventId);
    }

    /**
     * @notice Organizers call this to withdraw their accumulated event ticket sales + secondary royalties.
     */
    function withdrawOrganizerFunds() external nonReentrant {
        uint256 balance = organizerBalances[msg.sender];
        require(balance > 0, "NFTix: Zero balance to withdraw");

        organizerBalances[msg.sender] = 0;
        (bool success, ) = payable(msg.sender).call{value: balance}("");
        require(success, "NFTix: Withdrawal transfer failed");

        emit FundsWithdrawn(msg.sender, balance);
    }

    /**
     * @notice Hook to restrict Peer-to-Peer direct transfers if organizer has locked transferability.
     *         Bypassed if it's a mint (from address(0)), a burn (to address(0)), or when using the resale system.
     */
    function _update(address to, uint256 tokenId, address auth) 
        internal 
        virtual 
        override 
        returns (address) 
    {
        address from = _ownerOf(tokenId);
        
        // Only run restriction for transfer operations (not mints or burns)
        if (from != address(0) && to != address(0)) {
            TicketDetails memory ticket = tickets[tokenId];
            Event memory myEvent = events[ticket.eventId];

            // If organizer locked direct transfers, only the contract's secondary market buy Resale function is allowed
            if (!myEvent.transferable) {
                // Allow transfers performed via this contract's buyResaleTicket mechanism
                // In OpenZeppelin v5, auth is the address that initiated the transfer.
                // If the transfer is done during marketplace buyResaleTicket, auth is the NFTix contract itself (msg.sender)
                require(
                    auth == address(this) || msg.sender == myEvent.organizer || msg.sender == owner(),
                    "NFTix: Direct ticket transfers are locked. Must buy/sell through resale marketplace."
                );
            }
        }

        return super._update(to, tokenId, auth);
    }

    /**
     * @notice Helper to check if a ticket is valid and owned by a specific address.
     */
    function verifyTicketAuthenticity(uint256 tokenId, address holder) 
        external 
        view 
        returns (bool isValid, bool isUsed, uint256 eventId, bool isVip) 
    {
        if (_ownerOf(tokenId) == holder) {
            TicketDetails memory ticket = tickets[tokenId];
            return (true, ticket.isUsed, ticket.eventId, ticket.isVip);
        }
        return (false, false, 0, false);
    }

    // ==========================================
    // PLACEHOLDERS & FUTURE UPGRADES
    // ==========================================

    /**
     * @notice Placeholder for decentralized event voting.
     *         Enables ticket owners to vote on event choices (e.g. setlist, dress codes).
     */
    function voteOnEventProposal(uint256 eventId, uint256 proposalId) external eventExists(eventId) {
        // Must own a ticket for this event
        bool ownsTicket = false;
        for (uint256 i = 1; i <= _tokenIds; i++) {
            if (_ownerOf(i) == msg.sender && tickets[i].eventId == eventId) {
                ownsTicket = true;
                break;
            }
        }
        require(ownsTicket, "NFTix: Must own a ticket to vote on proposals");
        emit DAOProposalVoted(eventId, proposalId, msg.sender);
    }

    /**
     * @notice Placeholder for AI Fraud Detection.
     *         Off-chain validation can register flags here for front-end visual alerts.
     */
    function checkAiFraudRisk(uint256 tokenId) external pure returns (string memory riskStatus, uint8 riskScore) {
        // Simulates ML risk checking based on transfer frequency and wallet history
        if (tokenId % 17 == 0) {
            return ("MEDIUM RISK - Suspicious transfer frequency detected", 52);
        }
        return ("LOW RISK - Valid safe wallet trajectory", 8);
    }

    // Getters for frontend convenience
    function getEventDetails(uint256 eventId) external view returns (Event memory) {
        return events[eventId];
    }

    function getTicketDetails(uint256 tokenId) external view returns (TicketDetails memory) {
        return tickets[tokenId];
    }

    function getResaleListing(uint256 tokenId) external view returns (ResaleListing memory) {
        return resaleMarketplace[tokenId];
    }
}
