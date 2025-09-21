// Demo addresses for the trade finance platform on Flare Coston2 testnet
export const DEMO_ADDRESSES = {
  // Core participant addresses on Flare Coston2 testnet
  SELLER: '0x9281B31230C735867a2Fd62aF8ec816Cc1714521',
  BUYER: '0x139E4d70f435d8c2d17400566DB8cB0d7483bf30',
  FINANCIER: '0x139E4d70f435d8c2d17400566DB8cB0d7483bf30', // Same as buyer for demo
  MARKETPLACE_ADMIN: '', // To be set when needed
  
  // Legacy addresses (keeping for backwards compatibility)
  LEGACY_SELLER: '0x8f2B3C7d8E4A9F6b2D5c8E1A3F7B9C4D6E8F0A2B',
  LEGACY_BUYER: '0x742d35Cc6432C0532590F0dd92D5a4F7822BC43c',
} as const;

// Role-based address mapping for Flare Coston2 testnet
export const ROLE_ADDRESSES = {
  seller: DEMO_ADDRESSES.SELLER,
  buyer: DEMO_ADDRESSES.BUYER,
  financier: DEMO_ADDRESSES.FINANCIER,
  admin: DEMO_ADDRESSES.MARKETPLACE_ADMIN,
} as const;

// Network information
export const NETWORK_INFO = {
  name: 'Flare Coston2 Testnet',
  chainId: 114,
  chainIdHex: '0x72',
  rpcUrl: 'https://coston2-api.flare.network/ext/bc/C/rpc',
  explorerUrl: 'https://coston2-explorer.flare.network',
  nativeCurrency: {
    name: 'Coston2 Flare',
    symbol: 'C2FLR',
    decimals: 18,
  },
} as const;

// Utility functions
export const getDemoAddress = (role: keyof typeof ROLE_ADDRESSES): string => {
  return ROLE_ADDRESSES[role] || '';
};

export const isKnownDemoAddress = (address: string): boolean => {
  return Object.values(DEMO_ADDRESSES).includes(address as any);
};

export const getAddressRole = (address: string): string | null => {
  for (const [role, addr] of Object.entries(ROLE_ADDRESSES)) {
    if (addr.toLowerCase() === address.toLowerCase()) {
      return role;
    }
  }
  return null;
};

// Display names for demo addresses on Flare Coston2
export const ADDRESS_DISPLAY_NAMES = {
  [DEMO_ADDRESSES.SELLER]: 'Demo Seller (Flare Coston2)',
  [DEMO_ADDRESSES.BUYER]: 'Demo Buyer (Flare Coston2)', 
  [DEMO_ADDRESSES.FINANCIER]: 'Demo Financier (Flare Coston2)',
  [DEMO_ADDRESSES.MARKETPLACE_ADMIN]: 'Marketplace Admin (Flare Coston2)',
} as const;

export const getDisplayName = (address: string): string => {
  return ADDRESS_DISPLAY_NAMES[address as keyof typeof ADDRESS_DISPLAY_NAMES] || 
         `${address.slice(0, 6)}...${address.slice(-4)}`;
};

// Explorer link helpers for Flare Coston2
export const getExplorerLink = (address: string, type: 'address' | 'tx' = 'address'): string => {
  return `${NETWORK_INFO.explorerUrl}/${type}/${address}`;
};

// Preset contract configuration for demo
export const DEMO_CONTRACT_CONFIG = {
  // These addresses can be preset in the escrow contract for demo purposes
  defaultSeller: DEMO_ADDRESSES.SELLER,
  defaultBuyer: DEMO_ADDRESSES.BUYER,
  platformTreasury: DEMO_ADDRESSES.FINANCIER, // Using financier as treasury for demo
  fdcVerifier: DEMO_ADDRESSES.MARKETPLACE_ADMIN || DEMO_ADDRESSES.SELLER, // Fallback to seller if admin not set
} as const;

// Address validation for Flare Coston2
export const isValidFlareAddress = (address: string): boolean => {
  // Basic Ethereum address validation (Flare uses same format)
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

// Demo trading pairs and amounts (in USDT, 6 decimals)
export const DEMO_TRADE_AMOUNTS = {
  SMALL: '350000',     // $350,000 USDT (3 demo tokens)
  MEDIUM: '450000',    // $450,000 USDT (4 demo tokens)
  LARGE: '550000',     // $550,000 USDT (5 demo tokens)
  XLARGE: '750000',    // $750,000 USDT (7 demo tokens)
  
  // Amount ranges for demo token calculation
  RANGES: {
    '300000-399999': 3, // 3 demo tokens
    '400000-499999': 4, // 4 demo tokens
    '500000-599999': 5, // 5 demo tokens
    '600000-699999': 6, // 6 demo tokens
    '700000-799999': 7, // 7 demo tokens
    '800000-899999': 8, // 8 demo tokens
    '900000-999999': 9, // 9 demo tokens
    '1000000+': 10,     // 10+ demo tokens
  },
  
  // Default amount for forms (between 300,000-480,000)
  DEFAULT: '350000',
} as const;
