// Contract configuration for Flare Coston2 testnet
import { DEMO_CONTRACT_CONFIG } from './demoAddresses';

export const CONTRACTS = {
  // Enhanced Trade Finance Contract Addresses (deployed 2025-09-21)
  TRADE_ESCROW: process.env.NEXT_PUBLIC_TRADE_ESCROW_ADDRESS || '0x898B430f675C560B421EA032bEBD4bDD6e5434d3',
  INSTRUMENT_RWA: process.env.NEXT_PUBLIC_INSTRUMENT_RWA_ADDRESS || '0xced7D1e1C63Ee07fC3B44DfF21B5aB0426C8230c',
  USDT: process.env.NEXT_PUBLIC_USDT_ADDRESS || '0x3DC74324bDEaED5e339A5ca054D7E575DFc54eDd',
  TREASURY: process.env.NEXT_PUBLIC_TREASURY_ADDRESS || '0xDED1A2A74a5C0512A98dA8d6bD4B9E51C318084e',
  
  // Legacy addresses for backward compatibility
  SIMPLE_TRADE_ESCROW: process.env.NEXT_PUBLIC_SIMPLE_TRADE_ESCROW_ADDRESS || '',
  MOCK_USDT: process.env.NEXT_PUBLIC_MOCK_USDT_ADDRESS || '',
  
  // Demo configuration for Flare Coston2 testnet
  DEMO_CONFIG: DEMO_CONTRACT_CONFIG,
};

export const NETWORK_CONFIG = {
  chainId: 114,
  chainIdHex: '0x72',
  chainName: 'Flare Testnet Coston2',
  nativeCurrency: {
    name: 'Coston2 Flare',
    symbol: 'C2FLR',
    decimals: 18,
  },
  rpcUrls: ['https://coston2-api.flare.network/ext/bc/C/rpc'],
  blockExplorerUrls: ['https://coston2-explorer.flare.network/'],
};

// Enhanced Trade states enum (matching the EnhancedTradeEscrow contract)
export const TRADE_STATES = {
  CREATED: 0,     // Buyer creates trade
  EXECUTED: 1,    // Seller executes → RWA NFT minted
  FUNDED: 2,      // Financier funds → RWA NFT to financier
  SETTLED: 3,     // Buyer settles → RWA NFT to buyer
  COMPLETED: 4,   // Trade fully completed
  CANCELLED: 5,   // Trade cancelled
} as const;

export const TRADE_STATE_NAMES: Record<number, string> = {
  [TRADE_STATES.CREATED]: 'CREATED',
  [TRADE_STATES.EXECUTED]: 'EXECUTED',
  [TRADE_STATES.FUNDED]: 'FUNDED',
  [TRADE_STATES.SETTLED]: 'SETTLED',
  [TRADE_STATES.COMPLETED]: 'COMPLETED',
  [TRADE_STATES.CANCELLED]: 'CANCELLED',
};
