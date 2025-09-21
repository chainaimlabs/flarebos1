// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./InstrumentRWA.sol";

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

// Flare FDC interface for document verification
interface IFDCVerifier {
    function verifyDocument(string memory documentHash) external view returns (bool);
}

contract EnhancedTradeEscrow is ReentrancyGuard, Ownable {
    IERC20 public immutable USDT;
    IFDCVerifier public immutable fdcVerifier;
    InstrumentRWA public instrumentRWA;
    
    uint256 public constant PLATFORM_FEE_RATE = 25; // 0.25% in basis points
    address public immutable PLATFORM_TREASURY;
    
    enum TradeState {
        CREATED,     // 0 - Buyer creates trade
        EXECUTED,    // 1 - Seller executes → RWA NFT minted
        FUNDED,      // 2 - Financier funds → RWA NFT to financier
        SETTLED,     // 3 - Buyer settles → RWA NFT to buyer
        COMPLETED,   // 4 - Trade fully completed
        CANCELLED    // 5 - Trade cancelled
    }
    
    struct Trade {
        address buyer;
        address seller;
        address financier;       // Who funded the trade
        uint256 amount;
        uint256 deadline;
        TradeState state;
        uint256 createdAt;
        bool fdcVerified;
        uint256 instrumentTokenId; // RWA NFT token ID
        uint256 settlementAmount; // Amount buyer pays to financier
        // Moved strings to separate mapping to reduce stack depth
    }
    
    struct TradeMetadata {
        string billOfLadingHash; // Legacy field
        string leiId;            // LEI identifier
        string leiName;          // LEI company name
        string instrumentType;   // BL-1001-VALID-1 or BL-1002-BAD-2
    }
    
    mapping(uint256 => Trade) public trades;
    mapping(uint256 => TradeMetadata) public tradeMetadata;
    uint256 public nextTradeId = 1;
    
    event TradeCreated(
        uint256 indexed tradeId, 
        address indexed buyer, 
        address indexed seller, 
        uint256 amount,
        uint256 deadline
    );
    
    event TradeExecuted(
        uint256 indexed tradeId,
        uint256 indexed instrumentTokenId,
        string leiId,
        string instrumentType,
        address indexed seller
    );
    
    event TradeFunded(
        uint256 indexed tradeId, 
        address indexed financier,
        uint256 amount
    );
    
    event TradeSettled(
        uint256 indexed tradeId,
        address indexed buyer,
        address indexed financier,
        uint256 settlementAmount
    );
    
    event BillOfLadingSubmitted(
        uint256 indexed tradeId, 
        string billHash,
        address indexed seller
    );
    
    event TradeCompleted(
        uint256 indexed tradeId, 
        uint256 sellerAmount, 
        uint256 platformFee
    );
    
    event TradeCancelled(uint256 indexed tradeId);

    modifier onlyBuyer(uint256 _tradeId) {
        require(msg.sender == trades[_tradeId].buyer, "Only buyer can call this");
        _;
    }
    
    modifier onlySeller(uint256 _tradeId) {
        require(msg.sender == trades[_tradeId].seller, "Only seller can call this");
        _;
    }
    
    modifier tradeExists(uint256 _tradeId) {
        require(_tradeId > 0 && _tradeId < nextTradeId, "Trade does not exist");
        _;
    }

    constructor(
        address _usdt,
        address _fdcVerifier,
        address _treasury
    ) Ownable(msg.sender) {
        require(_usdt != address(0), "Invalid USDT address");
        require(_treasury != address(0), "Invalid treasury address");
        
        USDT = IERC20(_usdt);
        fdcVerifier = IFDCVerifier(_fdcVerifier);
        PLATFORM_TREASURY = _treasury;
    }
    
    function setInstrumentRWA(address _instrumentRWA) external onlyOwner {
        instrumentRWA = InstrumentRWA(_instrumentRWA);
    }
    
    function createTrade(
        address _seller,
        uint256 _amount,
        uint256 _deadlineDays
    ) external returns (uint256) {
        require(_seller != address(0), "Invalid seller address");
        require(_seller != msg.sender, "Cannot trade with yourself");
        require(_amount > 0, "Amount must be greater than 0");
        require(_deadlineDays > 0 && _deadlineDays <= 365, "Invalid deadline");
        
        uint256 deadline = block.timestamp + (_deadlineDays * 1 days);
        uint256 tradeId = nextTradeId++;
        
        trades[tradeId] = Trade({
            buyer: msg.sender,
            seller: _seller,
            financier: address(0),
            amount: _amount,
            deadline: deadline,
            state: TradeState.CREATED,
            createdAt: block.timestamp,
            fdcVerified: false,
            instrumentTokenId: 0,
            settlementAmount: 0
        });
        
        tradeMetadata[tradeId] = TradeMetadata({
            billOfLadingHash: "",
            leiId: "",
            leiName: "",
            instrumentType: ""
        });
        
        emit TradeCreated(tradeId, msg.sender, _seller, _amount, deadline);
        return tradeId;
    }
    
    // NEW: Seller executes trade and mints RWA NFT
    function executeTrade(
        uint256 _tradeId,
        string memory _leiId,
        string memory _leiName,
        string memory _instrumentType
    ) 
        external 
        nonReentrant 
        tradeExists(_tradeId) 
        onlySeller(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(trade.state == TradeState.CREATED, "Trade not in CREATED state");
        require(block.timestamp < trade.deadline, "Trade deadline passed");
        require(bytes(_leiId).length > 0, "Invalid LEI ID");
        require(bytes(_leiName).length > 0, "Invalid LEI name");
        require(bytes(_instrumentType).length > 0, "Invalid instrument type");
        
        // Mint RWA NFT to seller
        uint256 tokenId = instrumentRWA.mintInstrument(
            msg.sender,
            _tradeId,
            _leiId,
            _leiName,
            _instrumentType,
            trade.amount
        );
        
        // Update trade data
        trade.instrumentTokenId = tokenId;
        trade.state = TradeState.EXECUTED;
        
        // Update metadata
        tradeMetadata[_tradeId].leiId = _leiId;
        tradeMetadata[_tradeId].leiName = _leiName;
        tradeMetadata[_tradeId].instrumentType = _instrumentType;
        
        emit TradeExecuted(_tradeId, tokenId, _leiId, _instrumentType, msg.sender);
    }
    
    // NEW: Financier funds trade and gets RWA NFT
    function fundTrade(uint256 _tradeId) 
        external 
        nonReentrant 
        tradeExists(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(trade.state == TradeState.EXECUTED, "Trade not executed yet");
        require(block.timestamp < trade.deadline, "Trade deadline passed");
        require(trade.financier == address(0), "Trade already funded");
        
        // Transfer USDT from financier to this contract
        require(
            USDT.transferFrom(msg.sender, address(this), trade.amount),
            "USDT transfer failed"
        );
        
        // Transfer RWA NFT from seller to financier
        instrumentRWA.transferFrom(trade.seller, msg.sender, trade.instrumentTokenId);
        
        trade.financier = msg.sender;
        trade.state = TradeState.FUNDED;
        
        // Calculate settlement amount (trade amount + 5% yield for 120 days)
        trade.settlementAmount = trade.amount + (trade.amount * 5 * 120) / (365 * 100);
        
        emit TradeFunded(_tradeId, msg.sender, trade.amount);
    }
    
    // NEW: Buyer settles with financier and gets RWA NFT
    function settleTrade(uint256 _tradeId) 
        external 
        nonReentrant 
        tradeExists(_tradeId) 
        onlyBuyer(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(trade.state == TradeState.FUNDED, "Trade not funded");
        require(block.timestamp < trade.deadline, "Trade deadline passed");
        
        address currentNFTHolder = instrumentRWA.ownerOf(trade.instrumentTokenId);
        
        // Buyer pays settlement amount to current NFT holder
        require(
            USDT.transferFrom(msg.sender, currentNFTHolder, trade.settlementAmount),
            "Settlement payment failed"
        );
        
        // Transfer platform fee
        uint256 platformFee = (trade.amount * PLATFORM_FEE_RATE) / 10000;
        require(
            USDT.transferFrom(msg.sender, PLATFORM_TREASURY, platformFee),
            "Fee payment failed"
        );
        
        // Transfer RWA NFT to buyer
        instrumentRWA.transferFrom(currentNFTHolder, msg.sender, trade.instrumentTokenId);
        
        trade.state = TradeState.SETTLED;
        
        emit TradeSettled(_tradeId, msg.sender, currentNFTHolder, trade.settlementAmount);
        
        // Auto-complete trade
        trade.state = TradeState.COMPLETED;
        emit TradeCompleted(_tradeId, trade.settlementAmount, platformFee);
    }
    
    // Legacy function - kept for backward compatibility
    function submitBillOfLading(
        uint256 _tradeId,
        string memory _billHash
    ) 
        external 
        tradeExists(_tradeId) 
        onlySeller(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(trade.state == TradeState.FUNDED, "Trade not funded");
        require(block.timestamp < trade.deadline, "Trade deadline passed");
        require(bytes(_billHash).length > 0, "Invalid bill hash");
        
        tradeMetadata[_tradeId].billOfLadingHash = _billHash;
        trade.fdcVerified = _verifyDocumentHash(_billHash);
        
        emit BillOfLadingSubmitted(_tradeId, _billHash, msg.sender);
    }
    
    function _verifyDocumentHash(string memory _billHash) internal view returns (bool) {
        bytes memory hashBytes = bytes(_billHash);
        return hashBytes.length >= 32;
    }
    
    function cancelTrade(uint256 _tradeId) 
        external 
        tradeExists(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(
            msg.sender == trade.buyer || msg.sender == trade.seller,
            "Only buyer or seller can cancel"
        );
        require(
            trade.state == TradeState.CREATED || 
            trade.state == TradeState.EXECUTED || 
            trade.state == TradeState.FUNDED,
            "Cannot cancel trade in current state"
        );
        
        if (trade.state == TradeState.FUNDED) {
            // Refund the financier
            require(USDT.transfer(trade.financier, trade.amount), "Refund failed");
            
            // Return NFT to seller
            if (trade.instrumentTokenId > 0) {
                address currentHolder = instrumentRWA.ownerOf(trade.instrumentTokenId);
                instrumentRWA.transferFrom(currentHolder, trade.seller, trade.instrumentTokenId);
            }
        }
        
        trade.state = TradeState.CANCELLED;
        emit TradeCancelled(_tradeId);
    }
    
    function getTrade(uint256 _tradeId) 
        external 
        view 
        tradeExists(_tradeId) 
        returns (Trade memory) 
    {
        return trades[_tradeId];
    }
    
    function getTradesByBuyer(address _buyer) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256[] memory result = new uint256[](nextTradeId - 1);
        uint256 count = 0;
        
        for (uint256 i = 1; i < nextTradeId; i++) {
            if (trades[i].buyer == _buyer) {
                result[count] = i;
                count++;
            }
        }
        
        assembly {
            mstore(result, count)
        }
        
        return result;
    }
    
    function getTradesBySeller(address _seller) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256[] memory result = new uint256[](nextTradeId - 1);
        uint256 count = 0;
        
        for (uint256 i = 1; i < nextTradeId; i++) {
            if (trades[i].seller == _seller) {
                result[count] = i;
                count++;
            }
        }
        
        assembly {
            mstore(result, count)
        }
        
        return result;
    }
    
    // NEW: Get trades available for funding
    function getAvailableTradesForFunding() 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256[] memory result = new uint256[](nextTradeId - 1);
        uint256 count = 0;
        
        for (uint256 i = 1; i < nextTradeId; i++) {
            if (trades[i].state == TradeState.EXECUTED && block.timestamp < trades[i].deadline) {
                result[count] = i;
                count++;
            }
        }
        
        assembly {
            mstore(result, count)
        }
        
        return result;
    }
}
