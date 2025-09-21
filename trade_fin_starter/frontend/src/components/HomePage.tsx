"use client";

import React from 'react';
import Link from "next/link";
import { 
  Wallet, 
  Building2, 
  TrendingUp, 
  Shield,
  ArrowRight 
} from "lucide-react";
import { useFlareWallet } from "../contexts/FlareWalletContext";

export default function HomePage() {
  const { 
    account, 
    isConnected, 
    balance, 
    isLoading, 
    connectWallet, 
    disconnect,
    connectionStatus
  } = useFlareWallet();

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-blue-500 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">Flare-XRPL Trade Finance</span>
          </div>

          <nav className="hidden md:flex items-center space-x-6">
            <a href="#" className="text-sm font-medium hover:text-blue-500 transition-colors">
              Home
            </a>
            <Link href="/buyer" className="text-sm font-medium hover:text-blue-500 transition-colors">
              Buyer {isConnected && <span className="text-xs text-gray-500">({balance} C2FLR)</span>}
            </Link>
            <Link href="/seller" className="text-sm font-medium hover:text-blue-500 transition-colors">
              Seller {isConnected && <span className="text-xs text-gray-500">({balance} C2FLR)</span>}
            </Link>
            <Link href="/xrp-holder" className="text-sm font-medium hover:text-blue-500 transition-colors">
              XRP Yield
            </Link>
          </nav>

          {!isConnected ? (
            <button 
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center"
              onClick={connectWallet}
              disabled={isLoading}
            >
              {isLoading ? 'Connecting...' : 'Connect Wallet'}
              <Wallet className="ml-2 h-4 w-4" />
            </button>
          ) : connectionStatus === 'wrong_network' ? (
            <button 
              className="border border-gray-300 px-4 py-2 rounded-lg text-sm"
              onClick={() => window.location.reload()}
            >
              Switch to Flare Coston2
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <div className="text-sm">
                <div className="font-medium">Flare Coston2</div>
                <div className="text-gray-500">
                  {account?.slice(0, 6)}...{account?.slice(-4)} • {balance} C2FLR
                </div>
              </div>
              <button 
                className="border border-gray-300 px-4 py-2 rounded-lg text-sm"
                onClick={disconnect}
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="mx-auto max-w-5xl text-center">
            <div className="mb-6 mx-auto bg-gray-100 rounded-full px-4 py-2 text-sm text-gray-600 inline-block">
              Powered by Flare FDC + XRPL Settlement
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl text-balance mx-auto">
              <span className="text-blue-600 tracking-widest">Trade Finance</span>
              <br />
              <span className="text-2xl sm:text-3xl lg:text-4xl font-medium text-gray-600 block mt-2">
                Real-World Data + Cross-Chain Liquidity
              </span>
              <br />
              <span className="text-blue-600 leading-6 text-lg sm:text-xl text-balance max-w-2xl mx-auto block mt-4">
                Bill of Lading Verification with Instant USDT Settlement
              </span>
            </h1>
            
            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-x-6">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg flex items-center">
                Start Trading
                <ArrowRight className="ml-2 h-5 w-5" />
              </button>
              <button className="border border-gray-300 px-8 py-3 rounded-lg">
                View Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20" id="roles">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Choose Your Role</h2>
            <p className="mt-4 text-lg text-gray-600">
              Simple interfaces for each participant in trade finance
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="border rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="pb-8">
                <h3 className="text-2xl font-semibold">Buyers</h3>
                <p className="text-base text-gray-600 mt-2">
                  Create escrow contracts and pay sellers upon delivery verification
                </p>
              </div>
              <div className="flex-grow">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Create trade escrows</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Fund with USDT</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Automatic payment on delivery</span>
                  </li>
                </ul>
                <Link href="/buyer">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Access Buyer Interface
                  </button>
                </Link>
              </div>
            </div>

            <div className="border border-blue-200 rounded-lg p-6 bg-blue-50/50 hover:shadow-lg transition-shadow">
              <div className="pb-8">
                <div className="bg-blue-600 text-white px-2 py-1 rounded text-xs mb-2 inline-block">FDC Verified</div>
                <h3 className="text-2xl font-semibold">Sellers</h3>
                <p className="text-base text-gray-600 mt-2">
                  Submit bill of lading and get paid instantly via FDC verification
                </p>
              </div>
              <div className="flex-grow">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Submit bill of lading</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">FDC document verification</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Instant USDT payment</span>
                  </li>
                </ul>
                <Link href="/seller">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Access Seller Interface
                  </button>
                </Link>
              </div>
            </div>

            <div className="border rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="pb-8">
                <h3 className="text-2xl font-semibold">XRP Yield Providers</h3>
                <p className="text-base text-gray-600 mt-2">
                  Provide liquidity backing and earn real yield from FTSO delegation
                </p>
              </div>
              <div className="flex-grow">
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-3">
                    <Wallet className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">FTSO delegation rewards</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Wallet className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Trade finance backing fees</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Wallet className="h-5 w-5 text-blue-600 flex-shrink-0" />
                    <span className="text-sm">Live yield tracking</span>
                  </li>
                </ul>
                <Link href="/xrp-holder">
                  <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Start Earning Yield
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}