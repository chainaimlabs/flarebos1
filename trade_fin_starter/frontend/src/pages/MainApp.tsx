"use client";

import React, { useState, useEffect } from 'react';
import FlareTradeFinanceUI from '../components/FlareTradeFinanceUI';
import BuyerPage from '../../app/buyer/page';
import SellerPage from './SellerPage';
import { FlareWalletProvider } from '../contexts/FlareWalletContext';
import { 
  DollarSign, 
  Shield, 
  Clock, 
  User,
  Building2,
  ArrowRight,
  CheckCircle,
  AlertTriangle,
  FileText,
  CreditCard,
  RefreshCcw,
  ExternalLink
} from "lucide-react";
import { useFlareWallet } from '../contexts/FlareWalletContext';
import { enhancedContractService, EnhancedTrade } from '../contracts/EnhancedContractService';
import { TRADE_STATE_NAMES, TRADE_STATES } from '../contracts/config';
import { DEMO_ADDRESSES, getDisplayName, getExplorerLink } from '../contracts/demoAddresses';

// Real Marketplace Component with Blockchain Integration
function MarketplacePage() {
  const { 
    isConnected, 
    account, 
    connectWallet, 
    connectionStatus,
    switchToFlareCoston2
  } = useFlareWallet();

  const [marketplaceTrades, setMarketplaceTrades] = useState<EnhancedTrade[]>([]);
  const [isLoadingMarketplace, setIsLoadingMarketplace] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  // Load marketplace trades on component mount and when wallet connects
  useEffect(() => {
    if (isConnected && account) {
      loadMarketplaceTrades();
    }
  }, [isConnected, account]);

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(''), 5000);
  };

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(''), 5000);
  };

  const loadMarketplaceTrades = async () => {
    if (!isConnected || !account) {
      console.log('Wallet not connected, skipping marketplace load');
      return;
    }

    setIsLoadingMarketplace(true);
    try {
      // Ensure enhanced contract service is initialized
      if (!enhancedContractService['tradeEscrowContract']) {
        console.log('Enhanced contracts not initialized, initializing...');
        const provider = new (window as any).ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        await enhancedContractService.initialize(signer);
      }

      console.log('Loading all trades from enhanced contract...');
      const allTrades = await enhancedContractService.getAllTrades();
      console.log('Loaded trades:', allTrades);
      setMarketplaceTrades(allTrades);
      
      if (allTrades.length === 0) {
        console.log('No trades found on blockchain');
      } else {
        console.log(`Successfully loaded ${allTrades.length} trades`);
      }
    } catch (error: any) {
      console.error('Error loading marketplace trades:', error);
      showError('Failed to load marketplace trades from blockchain: ' + error.message);
    } finally {
      setIsLoadingMarketplace(false);
    }
  };

  // Helper function to get demo USDT display
  const getDemoUSDTDisplay = (amount: string): string => {
    const numAmount = parseInt(amount);
    if (numAmount >= 300000 && numAmount <= 399999) {
      return ' (3 USDT demo tokens)';
    } else if (numAmount >= 400000 && numAmount <= 499999) {
      return ' (4 USDT demo tokens)';
    } else if (numAmount >= 500000 && numAmount <= 599999) {
      return ' (5 USDT demo tokens)';
    } else if (numAmount >= 600000 && numAmount <= 699999) {
      return ' (6 USDT demo tokens)';
    } else if (numAmount >= 700000 && numAmount <= 799999) {
      return ' (7 USDT demo tokens)';
    } else if (numAmount >= 800000 && numAmount <= 899999) {
      return ' (8 USDT demo tokens)';
    } else if (numAmount >= 900000 && numAmount <= 999999) {
      return ' (9 USDT demo tokens)';
    } else if (numAmount >= 1000000) {
      return ' (10+ USDT demo tokens)';
    }
    return '';
  };

  // Format date from timestamp
  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  // Get trade description based on amount and type
  const getTradeDescription = (trade: EnhancedTrade): string => {
    const amount = parseInt(trade.amount);
    if (amount >= 300000 && amount <= 399999) {
      return 'Electronics shipment including consumer devices and components for international distribution.';
    } else if (amount >= 400000 && amount <= 499999) {
      return 'Textile products including fabrics and garments for retail distribution networks.';
    } else if (amount >= 500000 && amount <= 599999) {
      return 'Industrial machinery and equipment for manufacturing operations and infrastructure development.';
    } else if (amount >= 600000 && amount <= 699999) {
      return 'Raw materials for manufacturing processes including metals, chemicals, and industrial components.';
    } else if (amount >= 700000 && amount <= 799999) {
      return 'Food and beverage products for distribution including packaged goods and agricultural commodities.';
    } else {
      return 'Mixed product shipment for international trade including various goods and commodities.';
    }
  };

  // Trade action handlers
  const handleExecuteTrade = async (trade: EnhancedTrade) => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    if (trade.state !== TRADE_STATES.CREATED) {
      showError('Trade must be in CREATED state for execution');
      return;
    }

    showSuccess(`Execute Trade #${trade.id} - Submitting bill of lading and initiating shipment...`);
  };

  const handleSettleTrade = async (trade: EnhancedTrade) => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    if (trade.state !== TRADE_STATES.FUNDED) {
      showError('Trade must be funded before settlement');
      return;
    }

    // Check if current user is the buyer
    if (account?.toLowerCase() !== trade.buyer.toLowerCase()) {
      showError('Only the buyer can settle this trade');
      return;
    }

    try {
      console.log('Settling trade:', trade.id);
      showSuccess('Settlement transaction submitted. Please wait for confirmation...');
      
      const tx = await enhancedContractService.settleTrade(trade.id);
      console.log('Settlement transaction sent:', tx.hash);
      
      // Wait for transaction confirmation
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess(`Trade #${trade.id} settled successfully! NFT transferred to buyer.`);
        // Reload marketplace trades to show updated state
        await loadMarketplaceTrades();
      } else {
        showError('Settlement transaction failed');
      }
    } catch (error: any) {
      console.error('Error settling trade:', error);
      if (error.reason) {
        showError(`Settlement failed: ${error.reason}`);
      } else if (error.message) {
        showError(`Error: ${error.message}`);
      } else {
        showError('Failed to settle trade. Please try again.');
      }
    }
  };

  const handleFinanceTrade = async (trade: EnhancedTrade) => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    if (trade.state !== TRADE_STATES.EXECUTED) {
      showError('Trade must be executed before funding');
      return;
    }

    try {
      console.log('Funding trade:', trade.id);
      showSuccess('Funding transaction submitted. Please wait for confirmation...');
      
      const tx = await enhancedContractService.fundTrade(trade.id);
      console.log('Funding transaction sent:', tx.hash);
      
      // Wait for transaction confirmation
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess(`Trade #${trade.id} funded successfully! You are now the financier.`);
        // Reload marketplace trades to show updated state
        await loadMarketplaceTrades();
      } else {
        showError('Funding transaction failed');
      }
    } catch (error: any) {
      console.error('Error funding trade:', error);
      if (error.reason) {
        showError(`Funding failed: ${error.reason}`);
      } else if (error.message) {
        showError(`Error: ${error.message}`);
      } else {
        showError('Failed to fund trade. Please try again.');
      }
    }
  };

  if (!isConnected) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fef7f7 0%, #fce7e7 100%)', padding: '40px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
            Trade Marketplace
          </h1>
          <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '40px' }}>
            Browse active trade opportunities and escrow contracts on Flare Coston2
          </p>
          
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '60px',
            textAlign: 'center',
            border: '2px solid #f9a8d4',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <div style={{
              height: '80px',
              width: '80px',
              background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 30px',
              boxShadow: '0 10px 40px rgba(236, 72, 153, 0.3)'
            }}>
              <Building2 style={{ height: '40px', width: '40px', color: 'white' }} />
            </div>
            
            <h3 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>
              Connect Your Wallet
            </h3>
            <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '30px' }}>
              Connect to Flare Coston2 to view active trade escrows and opportunities
            </p>
            
            <button 
              onClick={connectWallet}
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '16px 32px',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: '0 auto'
              }}
            >
              Connect Wallet
              <ArrowRight style={{ height: '20px', width: '20px' }} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (connectionStatus === 'wrong_network') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fef7f7 0%, #fce7e7 100%)', padding: '40px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            background: 'white',
            borderRadius: '30px',
            padding: '60px',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)',
            border: '3px solid #fbbf24'
          }}>
            <AlertTriangle style={{ height: '60px', width: '60px', color: '#f59e0b', margin: '0 auto 30px' }} />
            
            <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
              Wrong Network
            </h2>
            <p style={{ fontSize: '18px', color: '#64748b', marginBottom: '40px' }}>
              Please switch to Flare Coston2 network to view marketplace trades
            </p>
            
            <button 
              onClick={switchToFlareCoston2}
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '16px 32px',
                borderRadius: '12px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Switch to Flare Coston2
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fef7f7 0%, #fce7e7 100%)', padding: '40px' }}>
      {/* Error/Success Messages */}
      {error && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#fef2f2',
          border: '1px solid #fecaca',
          color: '#dc2626',
          padding: '16px',
          borderRadius: '8px',
          maxWidth: '400px',
          zIndex: 1000
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle style={{ height: '20px', width: '20px' }} />
            {error}
          </div>
        </div>
      )}

      {success && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: '#f0fdf4',
          border: '1px solid #bbf7d0',
          color: '#166534',
          padding: '16px',
          borderRadius: '8px',
          maxWidth: '400px',
          zIndex: 1000
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle style={{ height: '20px', width: '20px' }} />
            {success}
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
            Trade Marketplace ({marketplaceTrades.length})
          </h1>
          <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '30px' }}>
            Browse active trade opportunities and escrow contracts on Flare Coston2 blockchain
          </p>
          
          {/* Contract Information Panel */}
          <div style={{
            background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
            border: '2px solid #bbf7d0',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '30px'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#166534', marginBottom: '12px' }}>
              🔗 Smart Contract Information (Flare Coston2)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#166534', fontWeight: '600' }}>Trade Escrow Contract:</div>
                <a 
                  href="https://coston2-explorer.flare.network/address/0x6fE922ff09F66f8D4EB1f50534d85A349be3bA2B"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '12px', color: '#15803d', fontFamily: 'monospace', textDecoration: 'underline' }}
                >
                  0x6fE922ff09F66f8D4EB1f50534d85A349be3bA2B
                </a>
              </div>
              <div>
                <div style={{ fontSize: '14px', color: '#166534', fontWeight: '600' }}>USDT Contract:</div>
                <a 
                  href="https://coston2-explorer.flare.network/address/0x4A6702D13CE6A368A40F910C65f49A0D48bAb2Df"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '12px', color: '#15803d', fontFamily: 'monospace', textDecoration: 'underline' }}
                >
                  0x4A6702D13CE6A368A40F910C65f49A0D48bAb2Df
                </a>
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={loadMarketplaceTrades}
              disabled={isLoadingMarketplace}
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                color: 'white',
                fontWeight: '600',
                padding: '12px 24px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <RefreshCcw style={{ height: '16px', width: '16px' }} />
              {isLoadingMarketplace ? 'Loading...' : 'Load Trades'}
            </button>
            
            <button
              onClick={async () => {
                console.log('=== MARKETPLACE DEBUG ===');
                console.log('Connected:', isConnected);
                console.log('Account:', account);
                console.log('Trades loaded:', marketplaceTrades.length);
                console.log('Enhanced contract service:', enhancedContractService);
                if (enhancedContractService['tradeEscrowContract']) {
                  try {
                    const nextId = await enhancedContractService['tradeEscrowContract'].nextTradeId();
                    console.log('Next Trade ID from contract:', Number(nextId));
                  } catch (e) {
                    console.log('Error getting next trade ID:', e);
                  }
                }
                console.log('========================');
              }}
              style={{
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: 'white',
                fontWeight: '600',
                padding: '12px 24px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              Debug Info
            </button>
          </div>
        </div>

        {/* Marketplace Content */}
        {isLoadingMarketplace ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <RefreshCcw style={{ height: '60px', width: '60px', color: '#94a3b8', margin: '0 auto 20px', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontSize: '18px', color: '#64748b' }}>
              Loading marketplace trades from Flare Coston2 blockchain...
            </p>
          </div>
        ) : marketplaceTrades.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Building2 style={{ height: '60px', width: '60px', color: '#94a3b8', margin: '0 auto 20px' }} />
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#6b7280', marginBottom: '12px' }}>
              No Trades Found
            </h3>
            <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '20px' }}>
              No trades found on the Flare Coston2 blockchain. Create the first trade to get started!
            </p>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>
              Trades are loaded directly from the smart contract at: 0x6fE922ff09F66f8D4EB1f50534d85A349be3bA2B
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {marketplaceTrades.map((trade) => (
              <div key={trade.id} style={{
                border: '2px solid #f1f5f9',
                borderRadius: '15px',
                padding: '24px',
                background: 'white'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
                      Trade #{trade.id}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '16px' }}>
                      Created on {formatDate(trade.createdAt)} • Deadline: {formatDate(trade.deadline)}
                    </p>
                  </div>
                  <div style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    fontWeight: '600',
                    background: trade.state === TRADE_STATES.CREATED ? '#fdf2f8' : 
                               trade.state === TRADE_STATES.EXECUTED ? '#fce7f3' :
                               trade.state === TRADE_STATES.FUNDED ? '#fbcfe8' :
                               trade.state === TRADE_STATES.SETTLED ? '#f3e8ff' :
                               trade.state === TRADE_STATES.COMPLETED ? '#dcfce7' : '#fed7d7',
                    color: trade.state === TRADE_STATES.CREATED ? '#be185d' :
                           trade.state === TRADE_STATES.EXECUTED ? '#a21caf' :
                           trade.state === TRADE_STATES.FUNDED ? '#db2777' :
                           trade.state === TRADE_STATES.SETTLED ? '#7c3aed' :
                           trade.state === TRADE_STATES.COMPLETED ? '#059669' : '#dc2626'
                  }}>
                    {TRADE_STATE_NAMES[trade.state]}
                  </div>
                </div>
                
                {/* Trade Information Section */}
                <div style={{
                  background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText style={{ height: '16px', width: '16px', color: '#ec4899' }} />
                    Trade Information
                  </h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>TRADE VALUE</div>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ec4899' }}>
                        ${parseInt(trade.amount).toLocaleString()} USDT
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{getDemoUSDTDisplay(trade.amount)}</div>
                    </div>
                    
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>COUNTERPARTIES</div>
                      <div style={{ fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                        💼 Buyer: {trade.buyer.slice(0, 8)}...{trade.buyer.slice(-6)}
                      </div>
                      <div style={{ fontSize: '14px', color: '#1e293b' }}>
                        🏢 Seller: {trade.seller.slice(0, 8)}...{trade.seller.slice(-6)}
                      </div>
                    </div>
                    
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>TIMELINE</div>
                      <div style={{ fontSize: '14px', color: '#1e293b', marginBottom: '2px' }}>
                        📅 Created: {new Date(trade.createdAt * 1000).toLocaleDateString()}
                      </div>
                      <div style={{ fontSize: '14px', color: trade.deadline * 1000 < Date.now() ? '#dc2626' : '#1e293b' }}>
                        ⏰ Deadline: {new Date(trade.deadline * 1000).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>VERIFICATION</div>
                      <div style={{ 
                        fontSize: '14px', 
                        fontWeight: '600',
                        color: trade.fdcVerified ? '#166534' : '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        {trade.fdcVerified ? '✅' : '❌'} FDC {trade.fdcVerified ? 'Verified' : 'Pending'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Bill of Lading: {trade.billOfLadingHash ? 'Submitted' : 'Pending'}
                      </div>
                    </div>
                  </div>
                  
                  {/* Trade Description */}
                  <div style={{
                    background: 'white',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '12px',
                    marginTop: '12px'
                  }}>
                    <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '600', marginBottom: '4px' }}>TRADE DESCRIPTION</div>
                    <div style={{ fontSize: '14px', color: '#1e293b', lineHeight: '1.4' }}>
                      {getTradeDescription(trade)}
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons Section */}
                <div style={{
                  background: 'white',
                  border: '2px solid #f1f5f9',
                  borderRadius: '12px',
                  padding: '20px'
                }}>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CreditCard style={{ height: '16px', width: '16px', color: '#ec4899' }} />
                    Trade Actions
                  </h4>
                  
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {/* Execute Button - Only for CREATED trades */}
                    {trade.state === TRADE_STATES.CREATED && (
                      <button
                        onClick={() => handleExecuteTrade(trade)}
                        style={{
                          background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                          color: 'white',
                          fontWeight: '600',
                          padding: '12px 20px',
                          borderRadius: '10px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <ArrowRight style={{ height: '16px', width: '16px' }} />
                        Execute Trade (Seller)
                      </button>
                    )}
                    
                    {/* Fund Button - Only for EXECUTED trades and non-buyer/seller users */}
                    {trade.state === TRADE_STATES.EXECUTED && 
                     account?.toLowerCase() !== trade.buyer.toLowerCase() && 
                     account?.toLowerCase() !== trade.seller.toLowerCase() && (
                      <button
                        onClick={() => handleFinanceTrade(trade)}
                        style={{
                          background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
                          color: 'white',
                          fontWeight: '600',
                          padding: '12px 20px',
                          borderRadius: '10px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <DollarSign style={{ height: '16px', width: '16px' }} />
                        Fund Trade (Financier)
                      </button>
                    )}
                    
                    {/* Settle Button - Only for FUNDED trades and buyer only */}
                    {trade.state === TRADE_STATES.FUNDED && 
                     account?.toLowerCase() === trade.buyer.toLowerCase() && (
                      <button
                        onClick={() => handleSettleTrade(trade)}
                        style={{
                          background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                          color: 'white',
                          fontWeight: '600',
                          padding: '12px 20px',
                          borderRadius: '10px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '14px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <CheckCircle style={{ height: '16px', width: '16px' }} />
                        Settle Trade & Get NFT
                      </button>
                    )}
                    

                    
                    {/* Explorer Links */}
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => window.open(getExplorerLink(trade.buyer), '_blank')}
                        style={{
                          background: 'transparent',
                          color: '#64748b',
                          fontWeight: '600',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={getDisplayName(trade.buyer)}
                      >
                        <ExternalLink style={{ height: '12px', width: '12px' }} />
                        Buyer
                      </button>
                      
                      <button
                        onClick={() => window.open(getExplorerLink(trade.seller), '_blank')}
                        style={{
                          background: 'transparent',
                          color: '#64748b',
                          fontWeight: '600',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0',
                          cursor: 'pointer',
                          fontSize: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title={getDisplayName(trade.seller)}
                      >
                        <ExternalLink style={{ height: '12px', width: '12px' }} />
                        Seller
                      </button>
                    </div>
                  </div>
                  
                  {/* Action Status Messages */}
                  <div style={{ marginTop: '12px', fontSize: '12px', color: '#64748b' }}>
                    {trade.state === TRADE_STATES.CREATED && '📝 Trade created - waiting for seller execution'}
                    {trade.state === TRADE_STATES.EXECUTED && '🎯 Trade executed with RWA NFT - ready for funding'}
                    {trade.state === TRADE_STATES.FUNDED && '💰 Trade funded by financier - ready for settlement'}
                    {trade.state === TRADE_STATES.SETTLED && '📦 Trade settled - completing final steps'}
                    {trade.state === TRADE_STATES.COMPLETED && '✅ Trade completed successfully'}
                    {trade.state === TRADE_STATES.CANCELLED && '❌ Trade cancelled'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* CSS for loading animation */}
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// Marketplace Page Component
function OriginalMarketplacePage() {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fef7f7 0%, #fce7e7 100%)', padding: '40px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
          Trade Marketplace
        </h1>
        <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '40px' }}>
          Browse active trade opportunities and escrow contracts
        </p>
        
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          borderRadius: '20px',
          padding: '60px',
          textAlign: 'center',
          border: '2px dashed #f9a8d4'
        }}>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#6b7280', marginBottom: '12px' }}>
            Marketplace Coming Soon
          </h3>
          <p style={{ fontSize: '18px', color: '#6b7280' }}>
            Active trades and investment opportunities will be displayed here
          </p>
        </div>
      </div>
    </div>
  );
}

// XRP Yield Page Component
function XRPYieldPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fef7f7 0%, #fce7e7 100%)', padding: '40px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
          XRP Yield Dashboard
        </h1>
        <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '40px' }}>
          Provide liquidity and earn yield from trade finance backing
        </p>
        
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          borderRadius: '20px',
          padding: '60px',
          textAlign: 'center',
          border: '2px dashed #f9a8d4'
        }}>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#6b7280', marginBottom: '12px' }}>
            Yield Platform Coming Soon
          </h3>
          <p style={{ fontSize: '18px', color: '#6b7280' }}>
            XRP staking and yield generation features will be available here
          </p>
        </div>
      </div>
    </div>
  );
}

export default function MainApp() {
  const [currentPage, setCurrentPage] = useState('home');

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <FlareTradeFinanceUI onNavigate={handleNavigate} currentPage={currentPage} />;
      case 'marketplace':
        return <MarketplacePage />;
      case 'buyer':
        return <BuyerPage />;
      case 'seller':
        return <SellerPage />;
      case 'xrp-yield':
        return <XRPYieldPage />;
      default:
        return <FlareTradeFinanceUI onNavigate={handleNavigate} currentPage={currentPage} />;
    }
  };

  return (
    <FlareWalletProvider>
      <div>
        {/* Navigation Header - Only show on non-home pages */}
        {currentPage !== 'home' && (
          <header style={{
            position: 'sticky',
            top: 0,
            zIndex: 50,
            width: '100%',
            borderBottom: '1px solid rgba(236, 72, 153, 0.2)',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{
              maxWidth: '1400px',
              margin: '0 auto',
              display: 'flex',
              height: '100px', // Increased from 80px
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 40px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  height: '60px', // Increased from 50px
                  width: '60px', // Increased from 50px
                  borderRadius: '18px', // Slightly increased
                  background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 20px rgba(236, 72, 153, 0.3)',
                  cursor: 'pointer'
                }} onClick={() => handleNavigate('home')}>
                  <svg style={{ height: '36px', width: '36px', color: 'white' }} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
                  </svg>
                </div>
                <span style={{
                  fontSize: '32px', // Increased from 28px
                  fontWeight: 'bold',
                  background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  cursor: 'pointer'
                }} onClick={() => handleNavigate('home')}>
                  Flare-XRPL Trade Finance
                </span>
              </div>

              <nav style={{ display: 'flex', alignItems: 'center', gap: '50px' }}> {/* Increased gap from 40px */}
                {[
                  { name: 'Home', key: 'home' },
                  { name: 'Marketplace', key: 'marketplace' }, 
                  { name: 'Buyer', key: 'buyer' },
                  { name: 'Seller', key: 'seller' },
                  { name: 'XRP Yield', key: 'xrp-yield' }
                ].map((item) => (
                  <button 
                    key={item.key}
                    onClick={() => handleNavigate(item.key)}
                    style={{
                      fontSize: '20px', // Increased from 18px
                      fontWeight: '700', // Increased from 600
                      color: currentPage === item.key ? '#ec4899' : '#6b7280',
                      textDecoration: 'none',
                      transition: 'color 0.2s ease',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      borderBottom: currentPage === item.key ? '3px solid #ec4899' : 'none', // Increased thickness
                      paddingBottom: '6px', // Increased from 4px
                      paddingTop: '6px'
                    }} 
                    onMouseOver={(e) => e.currentTarget.style.color = '#ec4899'} 
                    onMouseOut={(e) => e.currentTarget.style.color = currentPage === item.key ? '#ec4899' : '#6b7280'}
                  >
                    {item.name}
                  </button>
                ))}
              </nav>
            </div>
          </header>
        )}

        {/* Page Content */}
        {renderCurrentPage()}
      </div>
    </FlareWalletProvider>
  );
}