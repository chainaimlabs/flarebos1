import { ethers } from 'ethers';
import { CONTRACTS, TRADE_STATES, TRADE_STATE_NAMES } from './config';
import { MOCK_USDT_ABI } from './MockUSDTABI';

// Enhanced Trade interface
export interface EnhancedTrade {
  id: number;
  buyer: string;
  seller: string;
  financier: string;
  amount: string;
  deadline: number;
  state: number;
  createdAt: number;
  fdcVerified: boolean;
  instrumentTokenId: number;
  settlementAmount: string;
  // Metadata from separate mapping
  leiId?: string;
  leiName?: string;
  instrumentType?: string;
  billOfLadingHash?: string;
}

// Enhanced Trade Escrow ABI (key functions)
const ENHANCED_TRADE_ESCROW_ABI = [
  // View functions
  "function getTrade(uint256 _tradeId) external view returns (tuple(address buyer, address seller, address financier, uint256 amount, uint256 deadline, uint8 state, uint256 createdAt, bool fdcVerified, uint256 instrumentTokenId, uint256 settlementAmount))",
  "function getTradesByBuyer(address _buyer) external view returns (uint256[])",
  "function getTradesBySeller(address _seller) external view returns (uint256[])",
  "function getAvailableTradesForFunding() external view returns (uint256[])",
  "function nextTradeId() external view returns (uint256)",
  "function tradeMetadata(uint256) external view returns (string billOfLadingHash, string leiId, string leiName, string instrumentType)",
  
  // State-changing functions
  "function createTrade(address _seller, uint256 _amount, uint256 _deadlineDays) external returns (uint256)",
  "function executeTrade(uint256 _tradeId, string memory _leiId, string memory _leiName, string memory _instrumentType) external",
  "function fundTrade(uint256 _tradeId) external",
  "function settleTrade(uint256 _tradeId) external",
  "function cancelTrade(uint256 _tradeId) external",
  
  // Events
  "event TradeCreated(uint256 indexed tradeId, address indexed buyer, address indexed seller, uint256 amount, uint256 deadline)",
  "event TradeExecuted(uint256 indexed tradeId, uint256 indexed instrumentTokenId, string leiId, string instrumentType, address indexed seller)",
  "event TradeFunded(uint256 indexed tradeId, address indexed financier, uint256 amount)",
  "event TradeSettled(uint256 indexed tradeId, address indexed buyer, address indexed financier, uint256 settlementAmount)",
  "event TradeCompleted(uint256 indexed tradeId, uint256 sellerAmount, uint256 platformFee)",
  "event TradeCancelled(uint256 indexed tradeId)"
];

// Instrument RWA ABI (key functions)
const INSTRUMENT_RWA_ABI = [
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "function getInstrumentData(uint256 tokenId) external view returns (tuple(string leiId, string leiName, string instrumentType, string ipfsHash, uint256 tradeId, uint256 instrumentValue, address issuer, bool negotiable, uint256 issuedAt))",
  "function getCurrentOwner(uint256 tokenId) external view returns (address)"
];

export class EnhancedContractService {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.JsonRpcSigner | null = null;
  private tradeEscrowContract: ethers.Contract | null = null;
  private instrumentRWAContract: ethers.Contract | null = null;
  private usdtContract: ethers.Contract | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.ethereum) {
      this.provider = new ethers.BrowserProvider(window.ethereum);
    }
  }

  async initialize(signer: ethers.JsonRpcSigner) {
    this.signer = signer;
    
    console.log('Initializing Enhanced ContractService...');
    console.log('Contract addresses:');
    console.log('TRADE_ESCROW:', CONTRACTS.TRADE_ESCROW);
    console.log('INSTRUMENT_RWA:', CONTRACTS.INSTRUMENT_RWA);
    console.log('USDT:', CONTRACTS.USDT);
    
    if (!CONTRACTS.TRADE_ESCROW || !CONTRACTS.INSTRUMENT_RWA || !CONTRACTS.USDT) {
      throw new Error('Enhanced contract addresses not set. Please check environment variables.');
    }

    try {
      this.tradeEscrowContract = new ethers.Contract(
        CONTRACTS.TRADE_ESCROW,
        ENHANCED_TRADE_ESCROW_ABI,
        signer
      );

      this.instrumentRWAContract = new ethers.Contract(
        CONTRACTS.INSTRUMENT_RWA,
        INSTRUMENT_RWA_ABI,
        signer
      );

      this.usdtContract = new ethers.Contract(
        CONTRACTS.USDT,
        MOCK_USDT_ABI,
        signer
      );
      
      console.log('Enhanced contracts initialized successfully');
      
      // Test connection
      try {
        const nextTradeId = await this.tradeEscrowContract.nextTradeId();
        console.log('✅ Enhanced contract connection test successful - Next Trade ID:', nextTradeId.toString());
      } catch (testError) {
        console.error('❌ Enhanced contract connection test failed:', testError);
        throw new Error(`Enhanced contract connection test failed: ${testError.message}`);
      }
      
    } catch (error) {
      console.error('Failed to initialize enhanced contracts:', error);
      throw error;
    }
  }

  private requireContracts() {
    if (!this.tradeEscrowContract || !this.instrumentRWAContract || !this.usdtContract) {
      throw new Error('Enhanced contracts not initialized. Call initialize() first.');
    }
  }

  // Enhanced Trade Methods
  async executeTrade(
    tradeId: number,
    leiId: string,
    leiName: string,
    instrumentType: string
  ): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      console.log('Executing trade:', { tradeId, leiId, leiName, instrumentType });
      const tx = await this.tradeEscrowContract!.executeTrade(
        tradeId,
        leiId,
        leiName,
        instrumentType
      );
      console.log('Execute trade transaction sent:', tx.hash);
      return tx;
    } catch (error) {
      console.error('Error executing trade:', error);
      throw error;
    }
  }

  async fundTrade(tradeId: number): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const tx = await this.tradeEscrowContract!.fundTrade(tradeId);
      return tx;
    } catch (error) {
      console.error('Error funding trade:', error);
      throw error;
    }
  }

  async settleTrade(tradeId: number): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const tx = await this.tradeEscrowContract!.settleTrade(tradeId);
      return tx;
    } catch (error) {
      console.error('Error settling trade:', error);
      throw error;
    }
  }

  async getEnhancedTrade(tradeId: number): Promise<EnhancedTrade> {
    this.requireContracts();
    try {
      const [trade, metadata] = await Promise.all([
        this.tradeEscrowContract!.getTrade(tradeId),
        this.tradeEscrowContract!.tradeMetadata(tradeId)
      ]);
      
      return {
        id: tradeId,
        buyer: trade.buyer,
        seller: trade.seller,
        financier: trade.financier,
        amount: ethers.formatUnits(trade.amount, 6),
        deadline: Number(trade.deadline),
        state: Number(trade.state),
        createdAt: Number(trade.createdAt),
        fdcVerified: trade.fdcVerified,
        instrumentTokenId: Number(trade.instrumentTokenId),
        settlementAmount: ethers.formatUnits(trade.settlementAmount, 6),
        // Metadata
        billOfLadingHash: metadata.billOfLadingHash,
        leiId: metadata.leiId,
        leiName: metadata.leiName,
        instrumentType: metadata.instrumentType
      };
    } catch (error) {
      console.error('Error getting enhanced trade:', error);
      throw error;
    }
  }

  async getTradesBySellerAddress(sellerAddress: string): Promise<EnhancedTrade[]> {
    this.requireContracts();
    try {
      console.log('Getting trades for seller:', sellerAddress);
      const tradeIds = await this.tradeEscrowContract!.getTradesBySeller(sellerAddress);
      console.log('Found trade IDs:', tradeIds.map(id => Number(id)));
      
      const trades: EnhancedTrade[] = [];
      
      for (const tradeIdBigInt of tradeIds) {
        const tradeId = Number(tradeIdBigInt);
        try {
          const trade = await this.getEnhancedTrade(tradeId);
          trades.push(trade);
        } catch (error) {
          console.warn(`Failed to load trade ${tradeId}:`, error);
        }
      }
      
      console.log(`Loaded ${trades.length} trades for seller`);
      return trades;
    } catch (error) {
      console.error('Error getting trades by seller:', error);
      throw error;
    }
  }

  async getTradesByBuyerAddress(buyerAddress: string): Promise<EnhancedTrade[]> {
    this.requireContracts();
    try {
      const tradeIds = await this.tradeEscrowContract!.getTradesByBuyer(buyerAddress);
      const trades: EnhancedTrade[] = [];
      
      for (const tradeIdBigInt of tradeIds) {
        const tradeId = Number(tradeIdBigInt);
        try {
          const trade = await this.getEnhancedTrade(tradeId);
          trades.push(trade);
        } catch (error) {
          console.warn(`Failed to load trade ${tradeId}:`, error);
        }
      }
      
      return trades;
    } catch (error) {
      console.error('Error getting trades by buyer:', error);
      throw error;
    }
  }

  async getAvailableTradesForFunding(): Promise<EnhancedTrade[]> {
    this.requireContracts();
    try {
      const tradeIds = await this.tradeEscrowContract!.getAvailableTradesForFunding();
      const trades: EnhancedTrade[] = [];
      
      for (const tradeIdBigInt of tradeIds) {
        const tradeId = Number(tradeIdBigInt);
        try {
          const trade = await this.getEnhancedTrade(tradeId);
          trades.push(trade);
        } catch (error) {
          console.warn(`Failed to load trade ${tradeId}:`, error);
        }
      }
      
      return trades;
    } catch (error) {
      console.error('Error getting available trades for funding:', error);
      throw error;
    }
  }

  async getAllTrades(): Promise<EnhancedTrade[]> {
    this.requireContracts();
    try {
      console.log('Loading all trades from blockchain...');
      const nextTradeId = await this.tradeEscrowContract!.nextTradeId();
      const totalTrades = Number(nextTradeId);
      console.log(`Found ${totalTrades} total trades to load`);
      
      const trades: EnhancedTrade[] = [];
      
      // Load all trades from ID 1 to nextTradeId-1
      for (let tradeId = 1; tradeId < totalTrades; tradeId++) {
        try {
          const trade = await this.getEnhancedTrade(tradeId);
          trades.push(trade);
          console.log(`Loaded trade ${tradeId} with state ${trade.state}`);
        } catch (error) {
          console.warn(`Failed to load trade ${tradeId}:`, error);
        }
      }
      
      console.log(`Successfully loaded ${trades.length} trades`);
      return trades.sort((a, b) => b.id - a.id); // Sort by newest first
    } catch (error) {
      console.error('Error getting all trades:', error);
      throw error;
    }
  }

  // USDT Methods
  async getUSDTBalance(address: string): Promise<string> {
    this.requireContracts();
    try {
      const balance = await this.usdtContract!.balanceOf(address);
      return ethers.formatUnits(balance, 6);
    } catch (error) {
      console.error('Error getting USDT balance:', error);
      throw error;
    }
  }

  async approveUSDT(amount: string): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const amountWei = ethers.parseUnits(amount, 6);
      const tx = await this.usdtContract!.approve(CONTRACTS.TRADE_ESCROW, amountWei);
      return tx;
    } catch (error) {
      console.error('Error approving USDT:', error);
      throw error;
    }
  }

  // Create Trade (for buyers)
  async createTrade(
    sellerAddress: string,
    amount: string,
    deadlineDays: number
  ): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const amountWei = ethers.parseUnits(amount, 6);
      const tx = await this.tradeEscrowContract!.createTrade(
        sellerAddress,
        amountWei,
        deadlineDays
      );
      return tx;
    } catch (error) {
      console.error('Error creating trade:', error);
      throw error;
    }
  }

  // Utility Methods
  getTradeStateName(state: number): string {
    return TRADE_STATE_NAMES[state] || 'UNKNOWN';
  }

  isTradeState(state: number, expectedState: keyof typeof TRADE_STATES): boolean {
    return state === TRADE_STATES[expectedState];
  }

  // Event Listeners
  onTradeExecuted(callback: (tradeId: number, instrumentTokenId: number, leiId: string, instrumentType: string, seller: string) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeExecuted', (tradeId, instrumentTokenId, leiId, instrumentType, seller) => {
      callback(Number(tradeId), Number(instrumentTokenId), leiId, instrumentType, seller);
    });
  }

  onTradeFunded(callback: (tradeId: number, financier: string, amount: string) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeFunded', (tradeId, financier, amount) => {
      callback(Number(tradeId), financier, ethers.formatUnits(amount, 6));
    });
  }

  onTradeSettled(callback: (tradeId: number, buyer: string, financier: string, settlementAmount: string) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeSettled', (tradeId, buyer, financier, settlementAmount) => {
      callback(Number(tradeId), buyer, financier, ethers.formatUnits(settlementAmount, 6));
    });
  }

  // Remove all event listeners
  removeAllListeners() {
    if (this.tradeEscrowContract) {
      this.tradeEscrowContract.removeAllListeners();
    }
    if (this.instrumentRWAContract) {
      this.instrumentRWAContract.removeAllListeners();
    }
    if (this.usdtContract) {
      this.usdtContract.removeAllListeners();
    }
  }
}

// Singleton instance
export const enhancedContractService = new EnhancedContractService();
