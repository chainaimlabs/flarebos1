import { ethers } from 'ethers';
import { CONTRACTS } from './config';
import { SIMPLE_TRADE_ESCROW_ABI } from './SimpleTradeEscrowABI';
import { MOCK_USDT_ABI } from './MockUSDTABI';

export interface Trade {
  id: number;
  buyer: string;
  seller: string;
  amount: string;
  deadline: number;
  billOfLadingHash: string;
  state: number;
  createdAt: number;
  fdcVerified: boolean;
}

export class ContractService {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.JsonRpcSigner | null = null;
  private tradeEscrowContract: ethers.Contract | null = null;
  private usdtContract: ethers.Contract | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.ethereum) {
      this.provider = new ethers.BrowserProvider(window.ethereum);
    }
  }

  async initialize(signer: ethers.JsonRpcSigner) {
    this.signer = signer;
    
    console.log('Initializing ContractService...');
    console.log('Contract addresses from env:');
    console.log('SIMPLE_TRADE_ESCROW:', CONTRACTS.SIMPLE_TRADE_ESCROW);
    console.log('MOCK_USDT:', CONTRACTS.MOCK_USDT);
    
    // Check if contract addresses are set
    if (!CONTRACTS.SIMPLE_TRADE_ESCROW || !CONTRACTS.MOCK_USDT) {
      const error = 'Contract addresses not set. Please deploy contracts first and set NEXT_PUBLIC_SIMPLE_TRADE_ESCROW_ADDRESS and NEXT_PUBLIC_MOCK_USDT_ADDRESS environment variables.';
      console.error(error);
      throw new Error(error);
    }

    try {
      this.tradeEscrowContract = new ethers.Contract(
        CONTRACTS.SIMPLE_TRADE_ESCROW,
        SIMPLE_TRADE_ESCROW_ABI,
        signer
      );

      this.usdtContract = new ethers.Contract(
        CONTRACTS.MOCK_USDT,
        MOCK_USDT_ABI,
        signer
      );
      
      console.log('Contracts initialized successfully');
      console.log('Trade Escrow Contract:', this.tradeEscrowContract.target);
      console.log('USDT Contract:', this.usdtContract.target);
      
      // Test the connection
      try {
        const nextTradeId = await this.tradeEscrowContract.nextTradeId();
        console.log('✅ Contract connection test successful - Next Trade ID:', nextTradeId.toString());
      } catch (testError) {
        console.error('❌ Contract connection test failed:', testError);
        throw new Error(`Contract connection test failed: ${testError.message}`);
      }
      
    } catch (error) {
      console.error('Failed to initialize contracts:', error);
      throw error;
    }
  }

  private requireContracts() {
    if (!this.tradeEscrowContract || !this.usdtContract) {
      throw new Error('Contracts not initialized. Call initialize() first.');
    }
  }

  // USDT Contract Methods
  async getUSDTBalance(address: string): Promise<string> {
    this.requireContracts();
    try {
      const balance = await this.usdtContract!.balanceOf(address);
      return ethers.formatUnits(balance, 6); // USDT has 6 decimals
    } catch (error) {
      console.error('Error getting USDT balance:', error);
      throw error;
    }
  }

  async approveUSDT(amount: string): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const amountWei = ethers.parseUnits(amount, 6);
      const tx = await this.usdtContract!.approve(CONTRACTS.SIMPLE_TRADE_ESCROW, amountWei);
      return tx;
    } catch (error) {
      console.error('Error approving USDT:', error);
      throw error;
    }
  }

  async getUSDTAllowance(owner: string, spender: string): Promise<string> {
    this.requireContracts();
    try {
      const allowance = await this.usdtContract!.allowance(owner, spender);
      return ethers.formatUnits(allowance, 6);
    } catch (error) {
      console.error('Error getting USDT allowance:', error);
      throw error;
    }
  }

  async requestUSDTFromFaucet(): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const tx = await this.usdtContract!.faucet();
      return tx;
    } catch (error) {
      console.error('Error requesting USDT from faucet:', error);
      throw error;
    }
  }

  // Trade Escrow Contract Methods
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

  async cancelTrade(tradeId: number): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const tx = await this.tradeEscrowContract!.cancelTrade(tradeId);
      return tx;
    } catch (error) {
      console.error('Error cancelling trade:', error);
      throw error;
    }
  }

  async getTrade(tradeId: number): Promise<Trade> {
    this.requireContracts();
    try {
      const trade = await this.tradeEscrowContract!.getTrade(tradeId);
      return {
        id: tradeId,
        buyer: trade.buyer,
        seller: trade.seller,
        amount: ethers.formatUnits(trade.amount, 6),
        deadline: Number(trade.deadline),
        billOfLadingHash: trade.billOfLadingHash,
        state: Number(trade.state),
        createdAt: Number(trade.createdAt),
        fdcVerified: trade.fdcVerified,
      };
    } catch (error) {
      console.error('Error getting trade:', error);
      throw error;
    }
  }

  async getTradesByBuyer(buyerAddress: string): Promise<number[]> {
    this.requireContracts();
    try {
      const tradeIds = await this.tradeEscrowContract!.getTradesByBuyer(buyerAddress);
      return tradeIds.map((id: bigint) => Number(id));
    } catch (error) {
      console.error('Error getting trades by buyer:', error);
      throw error;
    }
  }

  async getTradesBySeller(sellerAddress: string): Promise<number[]> {
    this.requireContracts();
    try {
      const tradeIds = await this.tradeEscrowContract!.getTradesBySeller(sellerAddress);
      return tradeIds.map((id: bigint) => Number(id));
    } catch (error) {
      console.error('Error getting trades by seller:', error);
      throw error;
    }
  }

  async getAllTrades(): Promise<Trade[]> {
    this.requireContracts();
    try {
      console.log('Getting next trade ID...');
      const nextTradeId = await this.getNextTradeId();
      console.log('Next trade ID:', nextTradeId);
      
      const trades: Trade[] = [];
      
      // If nextTradeId is 1, it means no trades have been created yet
      if (nextTradeId <= 1) {
        console.log('No trades have been created yet');
        return trades;
      }
      
      // Load all trades from ID 1 to nextTradeId - 1
      for (let i = 1; i < nextTradeId; i++) {
        try {
          console.log(`Loading trade ${i}...`);
          const trade = await this.getTrade(i);
          trades.push(trade);
          console.log(`Loaded trade ${i}:`, trade);
        } catch (error) {
          // Skip trades that don't exist or are invalid
          console.warn(`Trade ${i} not found or invalid:`, error);
        }
      }
      
      console.log(`Successfully loaded ${trades.length} total trades`);
      return trades;
    } catch (error) {
      console.error('Error getting all trades:', error);
      throw error;
    }
  }

  async submitBillOfLading(
    tradeId: number,
    billHash: string
  ): Promise<ethers.ContractTransactionResponse> {
    this.requireContracts();
    try {
      const tx = await this.tradeEscrowContract!.submitBillOfLading(tradeId, billHash);
      return tx;
    } catch (error) {
      console.error('Error submitting bill of lading:', error);
      throw error;
    }
  }

  async getNextTradeId(): Promise<number> {
    this.requireContracts();
    try {
      const nextId = await this.tradeEscrowContract!.nextTradeId();
      return Number(nextId);
    } catch (error) {
      console.error('Error getting next trade ID:', error);
      throw error;
    }
  }

  async getPlatformFeeRate(): Promise<number> {
    this.requireContracts();
    try {
      const feeRate = await this.tradeEscrowContract!.PLATFORM_FEE_RATE();
      return Number(feeRate);
    } catch (error) {
      console.error('Error getting platform fee rate:', error);
      throw error;
    }
  }

  async getUSDTContractAddress(): Promise<string> {
    this.requireContracts();
    try {
      return await this.tradeEscrowContract!.USDT();
    } catch (error) {
      console.error('Error getting USDT contract address:', error);
      throw error;
    }
  }

  async getTreasuryAddress(): Promise<string> {
    this.requireContracts();
    try {
      return await this.tradeEscrowContract!.PLATFORM_TREASURY();
    } catch (error) {
      console.error('Error getting treasury address:', error);
      throw error;
    }
  }

  // Event listeners
  onTradeCreated(callback: (tradeId: number, buyer: string, seller: string, amount: string, deadline: number) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeCreated', (tradeId, buyer, seller, amount, deadline) => {
      callback(Number(tradeId), buyer, seller, ethers.formatUnits(amount, 6), Number(deadline));
    });
  }

  onTradeFunded(callback: (tradeId: number, amount: string) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeFunded', (tradeId, amount) => {
      callback(Number(tradeId), ethers.formatUnits(amount, 6));
    });
  }

  onTradeCompleted(callback: (tradeId: number, sellerAmount: string, platformFee: string) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeCompleted', (tradeId, sellerAmount, platformFee) => {
      callback(
        Number(tradeId),
        ethers.formatUnits(sellerAmount, 6),
        ethers.formatUnits(platformFee, 6)
      );
    });
  }

  onTradeCancelled(callback: (tradeId: number) => void) {
    this.requireContracts();
    this.tradeEscrowContract!.on('TradeCancelled', (tradeId) => {
      callback(Number(tradeId));
    });
  }

  // Remove all event listeners
  removeAllListeners() {
    if (this.tradeEscrowContract) {
      this.tradeEscrowContract.removeAllListeners();
    }
    if (this.usdtContract) {
      this.usdtContract.removeAllListeners();
    }
  }

  // Utility methods
  isValidAddress(address: string): boolean {
    return ethers.isAddress(address);
  }

  formatAmount(amount: string, decimals: number = 6): string {
    return ethers.parseUnits(amount, decimals).toString();
  }

  parseAmount(amount: bigint, decimals: number = 6): string {
    return ethers.formatUnits(amount, decimals);
  }
}

// Singleton instance
export const contractService = new ContractService();
