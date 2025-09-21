# Flare-XRPL Trade Finance Setup Instructions

## Quick Start

### 1. Navigate to the frontend directory:
```bash
cd C:\SATHYA\CHAINAIM3003\mcp-servers\easyaFlareBOS\flarebos1\trade_fin_starter\frontend
```

### 2. Install dependencies:
```bash
npm install
```

### 3. Install additional required packages:
```bash
npm install tailwindcss postcss autoprefixer
npm install @types/react @types/react-dom
npx tailwindcss init -p
```

### 4. Start the development server:
```bash
npm run dev
```

### 5. Open your browser:
Navigate to: http://localhost:3000

## What You'll See

The landing page will display:
- Header with wallet connection
- Three role-based sections (Buyer, Seller, XRP Holder)
- Clean, professional interface similar to TitanXDCV1

## Next Steps

1. **Connect MetaMask**: Click "Connect Wallet" to connect to Flare Coston2
2. **Add Flare Network**: MetaMask will prompt you to add the Flare Coston2 network
3. **Get Test Tokens**: Use Flare faucet to get C2FLR tokens
4. **Explore Roles**: Click on different role sections to see the interfaces

## Troubleshooting

If you encounter any issues:
1. Make sure MetaMask is installed
2. Ensure you're on the correct network (Flare Coston2)
3. Check console for any errors
4. Verify all dependencies are installed

## Files Created

Frontend Structure:
```
frontend/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
├── src/
│   ├── contexts/
│   │   └── FlareWalletContext.tsx
│   └── pages/
│       └── index.tsx
├── package.json
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

Smart Contracts:
```
contracts/
├── SimpleTradeEscrow.sol
└── MockUSDT.sol
```

The landing page is now ready to run!