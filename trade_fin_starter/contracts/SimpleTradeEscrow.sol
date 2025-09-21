// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

// Flare FDC interface for document verification
interface IFDCVerifier {
    function verifyDocument(string memory documentHash) external view returns (bool);
}

contract SimpleTradeEscrow is ReentrancyGuard, Ownable {
    IERC20 public immutable USDT;
    IFDCVerifier public immutable fdcVerifier;
    
    uint256 public constant PLATFORM_FEE_RATE = 25; // 0.25% in basis points
    address public immutable PLATFORM_TREASURY;
    
    enum TradeState {
        CREATED,
        FUNDED,
        BILL_SUBMITTED,
        COMPLETED,
        CANCELLED
    }
    
    struct Trade {
        address buyer;
        address seller;
        uint256 amount;
        uint256 deadline;
        string billOfLadingHash;
        TradeState state;
        uint256 createdAt;
        bool fdcVerified;
    }
    
    mapping(uint256 => Trade) public trades;
    uint256 public nextTradeId = 1;
    
    event TradeCreated(
        uint256 indexed tradeId, 
        address indexed buyer, 
        address indexed seller, 
        uint256 amount,
        uint256 deadline
    );
    
    event TradeFunded(uint256 indexed tradeId, uint256 amount);
    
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
            amount: _amount,
            deadline: deadline,
            billOfLadingHash: "",
            state: TradeState.CREATED,
            createdAt: block.timestamp,
            fdcVerified: false
        });
        
        emit TradeCreated(tradeId, msg.sender, _seller, _amount, deadline);
        return tradeId;
    }
    
    function fundTrade(uint256 _tradeId) 
        external 
        nonReentrant 
        tradeExists(_tradeId) 
        onlyBuyer(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(trade.state == TradeState.CREATED, "Trade not in CREATED state");
        require(block.timestamp < trade.deadline, "Trade deadline passed");
        
        // Transfer USDT from buyer to this contract
        require(
            USDT.transferFrom(msg.sender, address(this), trade.amount),
            "USDT transfer failed"
        );
        
        trade.state = TradeState.FUNDED;
        
        emit TradeFunded(_tradeId, trade.amount);
    }
    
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
        
        trade.billOfLadingHash = _billHash;
        trade.state = TradeState.BILL_SUBMITTED;
        
        // In a full implementation, this would trigger FDC verification
        // For now, we'll use a simple verification mechanism
        trade.fdcVerified = _verifyDocumentHash(_billHash);
        
        if (trade.fdcVerified) {
            _releaseFunds(_tradeId);
        }
        
        emit BillOfLadingSubmitted(_tradeId, _billHash, msg.sender);
    }
    
    function _verifyDocumentHash(string memory _billHash) internal view returns (bool) {
        // In production, this would use real FDC verification
        // For POC, we simulate verification based on hash length and format
        bytes memory hashBytes = bytes(_billHash);
        return hashBytes.length >= 32; // Simple validation for demo
    }
    
    function _releaseFunds(uint256 _tradeId) internal {
        Trade storage trade = trades[_tradeId];
        require(trade.fdcVerified, "Document not verified");
        
        uint256 platformFee = (trade.amount * PLATFORM_FEE_RATE) / 10000;
        uint256 sellerAmount = trade.amount - platformFee;
        
        // Transfer funds
        require(USDT.transfer(trade.seller, sellerAmount), "Seller payment failed");
        require(USDT.transfer(PLATFORM_TREASURY, platformFee), "Fee payment failed");
        
        trade.state = TradeState.COMPLETED;
        
        emit TradeCompleted(_tradeId, sellerAmount, platformFee);
    }
    
    function cancelTrade(uint256 _tradeId) 
        external 
        tradeExists(_tradeId) 
        onlyBuyer(_tradeId) 
    {
        Trade storage trade = trades[_tradeId];
        require(
            trade.state == TradeState.CREATED || trade.state == TradeState.FUNDED,
            "Cannot cancel trade in current state"
        );
        
        if (trade.state == TradeState.FUNDED) {
            // Refund the buyer
            require(USDT.transfer(trade.buyer, trade.amount), "Refund failed");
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
        
        // Resize array to actual count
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
        
        // Resize array to actual count
        assembly {
            mstore(result, count)
        }
        
        return result;
    }
}