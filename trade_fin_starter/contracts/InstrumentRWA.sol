// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract InstrumentRWA is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;
    address public tradeEscrow;
    
    struct InstrumentData {
        string leiId;           // LEI-123456789
        string leiName;         // "Acme Trading Corp"
        string instrumentType;  // "BL-1001-VALID-1" or "BL-1002-BAD-2"
        string ipfsHash;        // Mock: "QmMockHash123..."
        uint256 tradeId;        // Linked trade
        uint256 instrumentValue; // Cargo/trade value
        address issuer;         // Original seller
        bool negotiable;        // true (tradeable)
        uint256 issuedAt;       // Timestamp
    }
    
    mapping(uint256 => InstrumentData) public instrumentData;
    
    event InstrumentMinted(
        uint256 indexed tokenId,
        uint256 indexed tradeId,
        address indexed issuer,
        string leiId,
        string instrumentType
    );
    
    modifier onlyTradeEscrow() {
        require(msg.sender == tradeEscrow, "Only trade escrow can mint");
        _;
    }
    
    constructor() ERC721("Trade Instrument RWA", "TI-RWA") Ownable(msg.sender) {
        _nextTokenId = 1;
    }
    
    function setTradeEscrow(address _tradeEscrow) external onlyOwner {
        tradeEscrow = _tradeEscrow;
    }
    
    function mintInstrument(
        address to,
        uint256 tradeId,
        string memory leiId,
        string memory leiName,
        string memory instrumentType,
        uint256 instrumentValue
    ) external onlyTradeEscrow returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        
        // Generate mock IPFS hash based on instrument type
        string memory ipfsHash = _generateMockIPFS(instrumentType);
        
        instrumentData[tokenId] = InstrumentData({
            leiId: leiId,
            leiName: leiName,
            instrumentType: instrumentType,
            ipfsHash: ipfsHash,
            tradeId: tradeId,
            instrumentValue: instrumentValue,
            issuer: to,
            negotiable: true,
            issuedAt: block.timestamp
        });
        
        _mint(to, tokenId);
        _setTokenURI(tokenId, ipfsHash);
        
        emit InstrumentMinted(tokenId, tradeId, to, leiId, instrumentType);
        
        return tokenId;
    }
    
    function _generateMockIPFS(string memory instrumentType) internal pure returns (string memory) {
        bytes32 hash = keccak256(bytes(instrumentType));
        
        if (keccak256(bytes(instrumentType)) == keccak256("BL-1001-VALID-1")) {
            return "QmValidBL1001MockHash123456789abcdef";
        } else if (keccak256(bytes(instrumentType)) == keccak256("BL-1002-BAD-2")) {
            return "QmBadBL1002MockHash987654321fedcba";
        } else {
            return "QmGenericInstrumentMockHashdefault";
        }
    }
    
    function getInstrumentData(uint256 tokenId) external view returns (InstrumentData memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return instrumentData[tokenId];
    }
    
    function isNegotiable(uint256 tokenId) external view returns (bool) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return instrumentData[tokenId].negotiable;
    }
    
    function getCurrentOwner(uint256 tokenId) external view returns (address) {
        return ownerOf(tokenId);
    }
    
    // Override transfer functions to ensure only negotiable instruments can be traded
    function transferFrom(address from, address to, uint256 tokenId) public override(ERC721, IERC721) {
        require(instrumentData[tokenId].negotiable, "Instrument not negotiable");
        super.transferFrom(from, to, tokenId);
    }
    
    function safeTransferFrom(address from, address to, uint256 tokenId, bytes memory data) public override(ERC721, IERC721) {
        require(instrumentData[tokenId].negotiable, "Instrument not negotiable");
        super.safeTransferFrom(from, to, tokenId, data);
    }
}
