"use client";

import React, { useState, useEffect } from 'react';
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
import { useFlareWallet } from '../../src/contexts/FlareWalletContext';
import { enhancedContractService, EnhancedTrade } from '../../src/contracts/EnhancedContractService';
import { TRADE_STATE_NAMES, TRADE_STATES, CONTRACTS } from '../../src/contracts/config';
import { DEMO_ADDRESSES, getDisplayName, getExplorerLink } from '../../src/contracts/demoAddresses';

export default function BuyerPage() {
  const { 
    isConnected, 
    account, 
    balance, 
    usdtBalance,
    connectWallet, 
    connectionStatus,
    switchToFlareCoston2,
    refreshBalances,
    isLoading: walletLoading
  } = useFlareWallet();

  const [activeTab, setActiveTab] = useState('create');
  const [trades, setTrades] = useState<EnhancedTrade[]>([]);
  const [marketplaceTrades, setMarketplaceTrades] = useState<EnhancedTrade[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMarketplace, setIsLoadingMarketplace] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [lastTransactionHash, setLastTransactionHash] = useState<string>('');
  
  // Helper function to get random product type
  const getRandomProductType = () => {
    const productTypes = ['electronics', 'textiles', 'machinery', 'raw_materials', 'food_beverages', 'other'];
    return productTypes[Math.floor(Math.random() * productTypes.length)];
  };

  // Helper function to get default description based on product type
  const getDefaultDescription = (productType: string) => {
    const descriptions = {
      electronics: 'Electronics shipment including consumer devices and components',
      textiles: 'Textile products including fabrics and garments',
      machinery: 'Industrial machinery and equipment',
      raw_materials: 'Raw materials for manufacturing processes',
      food_beverages: 'Food and beverage products for distribution',
      other: 'Mixed product shipment for international trade'
    };
    return descriptions[productType as keyof typeof descriptions] || 'Product shipment for international trade';
  };

  // Initialize random product type
  const [randomProductType] = useState(() => getRandomProductType());

  // Trade creation form state with demo seller address for Flare Coston2
  const [tradeForm, setTradeForm] = useState({
    sellerAddress: DEMO_ADDRESSES.SELLER, // Demo seller address on Flare Coston2
    amount: '50000', // Default amount 50,000 USDT
    deadlineDays: '30',
    description: getDefaultDescription(randomProductType),
    productType: randomProductType
  });

  // Load trades when wallet connects or tab changes
  useEffect(() => {
    if (isConnected && account) {
      if (activeTab === 'manage') {
        loadTrades();
      } else if (activeTab === 'marketplace') {
        loadMarketplaceTrades();
      }
    }
  }, [isConnected, account, activeTab]);

  const handleTradeFormChange = (field: string, value: string) => {
    setTradeForm(prev => {
      const updated = { ...prev, [field]: value };
      
      // Update description when product type changes
      if (field === 'productType' && value) {
        updated.description = getDefaultDescription(value);
      }
      
      return updated;
    });
  };

  const showError = (message: string) => {
    setError(message);
    setTimeout(() => setError(''), 5000);
  };

  const showSuccess = (message: string) => {
    setSuccess(message);
    setTimeout(() => setSuccess(''), 5000);
  };

  const loadTrades = async () => {
    if (!account) return;

    setIsLoading(true);
    try {
      const loadedTrades = await enhancedContractService.getTradesByBuyerAddress(account);
      setTrades(loadedTrades);
    } catch (error) {
      console.error('Error loading trades:', error);
      showError('Failed to load trades from blockchain');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMarketplaceTrades = async () => {
    if (!isConnected || !account) {
      console.log('Wallet not connected, skipping marketplace load');
      return;
    }

    setIsLoadingMarketplace(true);
    try {
      console.log('Loading all trades from enhanced contract...');
      
      // Get all trades to show full marketplace visibility
      const allTrades = await enhancedContractService.getAllTrades();
      console.log('Loaded trades:', allTrades);
      setMarketplaceTrades(allTrades);
      
      if (allTrades.length === 0) {
        console.log('No trades found on blockchain');
      } else {
        console.log(`Successfully loaded ${allTrades.length} trades`);
      }
    } catch (error) {
      console.error('Error loading marketplace trades:', error);
      showError('Failed to load marketplace trades from blockchain: ' + error.message);
    } finally {
      setIsLoadingMarketplace(false);
    }
  };

  const createTrade = async () => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    if (!tradeForm.sellerAddress) {
      showError('Please enter a valid seller address');
      return;
    }

    if (!tradeForm.amount || parseFloat(tradeForm.amount) <= 0) {
      showError('Please enter a valid amount');
      return;
    }

    setIsLoading(true);
    try {
      const tx = await enhancedContractService.createTrade(
        tradeForm.sellerAddress,
        tradeForm.amount,
        parseInt(tradeForm.deadlineDays)
      );
      
      showSuccess('Trade creation transaction submitted. Waiting for confirmation...');
      setLastTransactionHash(tx.hash);
      
      // Wait for transaction confirmation
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess(`Trade created successfully! Trade will appear in marketplace once seller executes it.`);
        
        // Reset form but keep demo seller and default amount
        const newRandomProductType = getRandomProductType();
        setTradeForm({
          sellerAddress: DEMO_ADDRESSES.SELLER,
          amount: '50000', // Reset to default demo amount
          deadlineDays: '30',
          description: getDefaultDescription(newRandomProductType),
          productType: newRandomProductType
        });
        
        // Refresh trades if on manage tab
        if (activeTab === 'manage') {
          await loadTrades();
        }
        
        // Refresh marketplace if on marketplace tab
        if (activeTab === 'marketplace') {
          await loadMarketplaceTrades();
        }
      } else {
        showError('Transaction failed');
      }
    } catch (error: any) {
      console.error('Error creating trade:', error);
      if (error.reason) {
        showError(`Transaction failed: ${error.reason}`);
      } else if (error.message) {
        showError(`Error: ${error.message}`);
      } else {
        showError('Failed to create trade. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const requestUSDTFromFaucet = async () => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Access the USDT contract directly from enhanced service
      const tx = await enhancedContractService['usdtContract']!.faucet();
      showSuccess('USDT faucet request submitted. Waiting for confirmation...');
      setLastTransactionHash(tx.hash);
      
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess('1000 USDT received from faucet!');
        await refreshBalances();
      } else {
        showError('Transaction failed');
      }
    } catch (error: any) {
      console.error('Error requesting USDT:', error);
      if (error.reason) {
        showError(`Transaction failed: ${error.reason}`);
      } else if (error.message) {
        showError(`Error: ${error.message}`);
      } else {
        showError('Failed to request USDT from faucet.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettleTradeInMarketplace = async (tradeId: number) => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Settling trade:', tradeId);
      showSuccess('Settlement transaction submitted. Please wait for confirmation...');
      
      const tx = await enhancedContractService.settleTrade(tradeId);
      console.log('Settlement transaction sent:', tx.hash);
      setLastTransactionHash(tx.hash);
      
      // Wait for transaction confirmation
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess(`Trade #${tradeId} settled successfully! NFT transferred to you.`);
        
        // Refresh marketplace trades
        if (activeTab === 'marketplace') {
          await loadMarketplaceTrades();
        }
        
        // Refresh buyer trades if on manage tab
        if (activeTab === 'manage') {
          await loadTrades();
        }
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
    } finally {
      setIsLoading(false);
    }
  };

  // Format date from timestamp
  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  // Get trade description based on amount and type
  const getTradeDescription = (trade: EnhancedTrade): string => {
    const amount = parseInt(trade.amount);
    if (amount >= 30000 && amount <= 60000) {
      return 'Electronics shipment including consumer devices and components for international distribution.';
    } else if (amount >= 60000 && amount <= 100000) {
      return 'Textile products including fabrics and garments for retail distribution networks.';
    } else if (amount >= 100000) {
      return 'Industrial machinery and equipment for manufacturing operations worldwide.';
    }
    return 'Product shipment for international trade and distribution.';
  };

  // Connection Status Check
  if (!isConnected) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', padding: '40px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '60px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)'
          }}>
            <Shield style={{ height: '80px', width: '80px', color: '#3b82f6', margin: '0 auto 30px' }} />
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
              Buyer Dashboard
            </h1>
            <p style={{ fontSize: '20px', color: '#64748b', marginBottom: '40px' }}>
              Connect your wallet to create and manage international trade contracts
            </p>
            
            {connectionStatus === 'wrong_network' ? (
              <div>
                <div style={{
                  background: '#fef3c7',
                  border: '2px solid #f59e0b',
                  borderRadius: '10px',
                  padding: '20px',
                  marginBottom: '30px'
                }}>
                  <AlertTriangle style={{ height: '24px', width: '24px', color: '#f59e0b', margin: '0 auto 10px' }} />
                  <p style={{ color: '#92400e', fontSize: '16px', fontWeight: '600' }}>
                    Please switch to Flare Coston2 Testnet
                  </p>
                </div>
                <button
                  onClick={switchToFlareCoston2}
                  disabled={walletLoading}
                  style={{
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: 'white',
                    fontWeight: 'bold',
                    padding: '18px 36px',
                    borderRadius: '15px',
                    border: 'none',
                    cursor: walletLoading ? 'not-allowed' : 'pointer',
                    fontSize: '18px',
                    opacity: walletLoading ? 0.7 : 1
                  }}
                >
                  {walletLoading ? 'Switching...' : 'Switch to Flare Coston2'}
                </button>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={walletLoading}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '18px 36px',
                  borderRadius: '15px',
                  border: 'none',
                  cursor: walletLoading ? 'not-allowed' : 'pointer',
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  margin: '0 auto',
                  opacity: walletLoading ? 0.7 : 1
                }}
              >
                {walletLoading ? 'Connecting...' : 'Connect Wallet'}
                <Shield style={{ height: '20px', width: '20px' }} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', padding: '40px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
            <div style={{
              height: '60px',
              width: '60px',
              background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              borderRadius: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(59, 130, 246, 0.3)'
            }}>
              <Shield style={{ height: '30px', width: '30px', color: 'white' }} />
            </div>
            <div>
              <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                Trade Finance Buyer
              </h1>
              <p style={{ fontSize: '18px', color: '#64748b', margin: 0 }}>
                Create and manage international trade contracts
              </p>
            </div>
          </div>

          {/* Status Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            <div style={{
              background: 'white',
              borderRadius: '15px',
              padding: '24px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <User style={{ height: '20px', width: '20px', color: '#3b82f6' }} />
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Connected Account</span>
              </div>
              <div style={{ fontSize: '16px', color: '#1e293b', fontFamily: 'monospace' }}>
                {account?.slice(0, 8)}...{account?.slice(-6)}
              </div>
            </div>
            
            <div style={{
              background: 'white',
              borderRadius: '15px',
              padding: '24px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <DollarSign style={{ height: '20px', width: '20px', color: '#10b981' }} />
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>USDT Balance</span>
              </div>
              <div style={{ fontSize: '20px', color: '#10b981', fontWeight: '700' }}>
                {usdtBalance} USDT
              </div>
            </div>
            
            <div style={{
              background: 'white',
              borderRadius: '15px',
              padding: '24px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <Shield style={{ height: '20px', width: '20px', color: '#ec4899' }} />
                <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>C2FLR Balance</span>
              </div>
              <div style={{ fontSize: '20px', color: '#ec4899', fontWeight: '700' }}>
                {balance} C2FLR
              </div>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {error && (
          <div style={{
            background: '#fef2f2',
            border: '2px solid #ef4444',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <AlertTriangle style={{ height: '20px', width: '20px', color: '#ef4444' }} />
            <span style={{ color: '#dc2626', fontWeight: '600' }}>{error}</span>
          </div>
        )}

        {success && (
          <div style={{
            background: '#f0fdf4',
            border: '2px solid #10b981',
            borderRadius: '12px',
            padding: '16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <CheckCircle style={{ height: '20px', width: '20px', color: '#10b981' }} />
            <div>
              <span style={{ color: '#059669', fontWeight: '600' }}>{success}</span>
              {lastTransactionHash && (
                <div style={{ marginTop: '8px' }}>
                  <a 
                    href={`https://coston2-explorer.flare.network/tx/${lastTransactionHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ 
                      color: '#059669', 
                      textDecoration: 'underline',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    View Transaction <ExternalLink style={{ width: '12px', height: '12px' }} />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          marginBottom: '30px',
          background: 'white',
          padding: '8px',
          borderRadius: '15px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
        }}>
          {[
            { id: 'create', label: 'Create Trade', icon: <FileText style={{ height: '18px', width: '18px' }} /> },
            { id: 'manage', label: 'My Trades', icon: <User style={{ height: '18px', width: '18px' }} /> },
            { id: 'marketplace', label: 'Marketplace', icon: <Building2 style={{ height: '18px', width: '18px' }} /> },
            { id: 'faucet', label: 'Get USDT', icon: <DollarSign style={{ height: '18px', width: '18px' }} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: '12px 20px',
                borderRadius: '10px',
                border: 'none',
                background: activeTab === tab.id 
                  ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                  : 'transparent',
                color: activeTab === tab.id ? 'white' : '#64748b',
                fontWeight: activeTab === tab.id ? '600' : '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '16px',
                transition: 'all 0.2s ease'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Create Trade Tab */}
        {activeTab === 'create' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '30px' }}>
              Create New Trade
            </h2>
            
            <div style={{ display: 'grid', gap: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Seller Address
                </label>
                <input
                  type="text"
                  value={tradeForm.sellerAddress}
                  onChange={(e) => handleTradeFormChange('sellerAddress', e.target.value)}
                  placeholder="0x..."
                  style={{
                    width: '100%',
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    fontFamily: 'monospace',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
                <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
                  Demo seller: {getDisplayName(DEMO_ADDRESSES.SELLER)}
                </p>
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Trade Amount (USDT)
                </label>
                <input
                  type="number"
                  value={tradeForm.amount}
                  onChange={(e) => handleTradeFormChange('amount', e.target.value)}
                  placeholder="50000"
                  style={{
                    width: '100%',
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <div>
                <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Deadline (Days)
                </label>
                <input
                  type="number"
                  value={tradeForm.deadlineDays}
                  onChange={(e) => handleTradeFormChange('deadlineDays', e.target.value)}
                  placeholder="30"
                  style={{
                    width: '100%',
                    padding: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
              
              <button
                onClick={createTrade}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '18px 36px',
                  borderRadius: '15px',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  opacity: isLoading ? 0.7 : 1,
                  width: '100%'
                }}
              >
                {isLoading ? 'Creating...' : 'Create Trade'}
                <ArrowRight style={{ height: '20px', width: '20px' }} />
              </button>
            </div>
          </div>
        )}

        {/* My Trades Tab */}
        {activeTab === 'manage' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                My Trades ({trades.length})
              </h2>
              <button
                onClick={loadTrades}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: isLoading ? 0.7 : 1
                }}
              >
                <RefreshCcw style={{ height: '14px', width: '14px' }} />
                {isLoading ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div style={{ fontSize: '18px', color: '#64748b' }}>
                  Loading your trades...
                </div>
              </div>
            ) : trades.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <FileText style={{ height: '60px', width: '60px', color: '#d1d5db', margin: '0 auto 20px' }} />
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#9ca3af', marginBottom: '12px' }}>
                  No trades yet
                </h3>
                <p style={{ fontSize: '16px', color: '#d1d5db' }}>
                  Create your first trade to get started
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '20px' }}>
                {trades.map((trade) => (
                  <div
                    key={trade.id}
                    style={{
                      border: '2px solid #f3f4f6',
                      borderRadius: '15px',
                      padding: '24px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                            Trade #{trade.id}
                          </h3>
                          <span style={{
                            background: '#f3f4f6',
                            color: '#64748b',
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {TRADE_STATE_NAMES[trade.state] || 'UNKNOWN'}
                          </span>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                          <div>
                            <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Amount</div>
                            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                              ${parseFloat(trade.amount).toLocaleString()} USDT
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Seller</div>
                            <div style={{ fontSize: '14px', color: '#1e293b', fontFamily: 'monospace' }}>
                              {trade.seller.slice(0, 8)}...{trade.seller.slice(-6)}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Deadline</div>
                            <div style={{ fontSize: '14px', color: '#1e293b' }}>
                              {formatDate(trade.deadline)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ fontSize: '14px', color: '#64748b' }}>
                      {getTradeDescription(trade)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                Available Trades ({marketplaceTrades.length})
              </h2>
              <button
                onClick={loadMarketplaceTrades}
                disabled={isLoadingMarketplace}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: isLoadingMarketplace ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  opacity: isLoadingMarketplace ? 0.7 : 1
                }}
              >
                <RefreshCcw style={{ height: '14px', width: '14px' }} />
                {isLoadingMarketplace ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {isLoadingMarketplace ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <div style={{ fontSize: '18px', color: '#64748b' }}>
                  Loading marketplace trades...
                </div>
              </div>
            ) : marketplaceTrades.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <Building2 style={{ height: '60px', width: '60px', color: '#d1d5db', margin: '0 auto 20px' }} />
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#9ca3af', marginBottom: '12px' }}>
                  No trades in marketplace
                </h3>
                <p style={{ fontSize: '16px', color: '#d1d5db' }}>
                  All trades will appear here for full marketplace visibility
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '20px' }}>
                {marketplaceTrades.map((trade) => (
                  <div
                    key={trade.id}
                    style={{
                      border: '2px solid #f3f4f6',
                      borderRadius: '15px',
                      padding: '24px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                          <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                            Trade #{trade.id}
                          </h3>
                          <span style={{
                            background: trade.state === 0 ? '#fdf2f8' : 
                                       trade.state === 1 ? '#fce7f3' :
                                       trade.state === 2 ? '#fbcfe8' :
                                       trade.state === 3 ? '#f3e8ff' :
                                       trade.state === 4 ? '#dcfce7' : '#fed7d7',
                            color: trade.state === 0 ? '#be185d' :
                                   trade.state === 1 ? '#a21caf' :
                                   trade.state === 2 ? '#db2777' :
                                   trade.state === 3 ? '#7c3aed' :
                                   trade.state === 4 ? '#059669' : '#dc2626',
                            padding: '4px 12px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            {TRADE_STATE_NAMES[trade.state]}
                          </span>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                          <div>
                            <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Amount</div>
                            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                              ${parseFloat(trade.amount).toLocaleString()} USDT
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Seller</div>
                            <div style={{ fontSize: '14px', color: '#1e293b', fontFamily: 'monospace' }}>
                              {trade.seller.slice(0, 8)}...{trade.seller.slice(-6)}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>Buyer</div>
                            <div style={{ fontSize: '14px', color: '#1e293b', fontFamily: 'monospace' }}>
                              {trade.buyer.slice(0, 8)}...{trade.buyer.slice(-6)}
                            </div>
                          </div>
                        </div>

                        {/* Show RWA NFT details */}
                        {trade.instrumentTokenId > 0 && (
                          <div style={{
                            background: 'linear-gradient(135deg, #f3e8ff 0%, #ede9fe 100%)',
                            padding: '16px',
                            borderRadius: '12px',
                            marginTop: '16px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                              <Shield style={{ width: '16px', height: '16px', color: '#8b5cf6' }} />
                              <span style={{ fontSize: '14px', fontWeight: '600', color: '#8b5cf6' }}>
                                RWA NFT #{trade.instrumentTokenId}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
                              <div>
                                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>LEI ID</div>
                                <div style={{ fontSize: '12px', color: '#1e293b', fontFamily: 'monospace' }}>{trade.leiId}</div>
                              </div>
                              <div>
                                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>Company</div>
                                <div style={{ fontSize: '12px', color: '#1e293b' }}>{trade.leiName}</div>
                              </div>
                              <div>
                                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>Type</div>
                                <div style={{ fontSize: '12px', color: '#1e293b', fontFamily: 'monospace' }}>{trade.instrumentType}</div>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Action Buttons */}
                        {trade.state === TRADE_STATES.FUNDED && account?.toLowerCase() === trade.buyer.toLowerCase() && (
                          <div style={{ marginTop: '20px' }}>
                            <button
                              onClick={() => handleSettleTradeInMarketplace(trade.id)}
                              disabled={isLoading}
                              style={{
                                background: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
                                color: 'white',
                                fontWeight: 'bold',
                                padding: '12px 24px',
                                borderRadius: '12px',
                                border: 'none',
                                cursor: isLoading ? 'not-allowed' : 'pointer',
                                fontSize: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                opacity: isLoading ? 0.7 : 1
                              }}
                            >
                              <CheckCircle style={{ height: '16px', width: '16px' }} />
                              {isLoading ? 'Settling...' : 'Settle Trade & Claim NFT'}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* USDT Faucet Tab */}
        {activeTab === 'faucet' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '30px' }}>
              Get Test USDT
            </h2>
            
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <DollarSign style={{ height: '80px', width: '80px', color: '#10b981', margin: '0 auto 30px' }} />
              
              <p style={{ fontSize: '18px', color: '#64748b', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
                Get test USDT tokens from the faucet to try out the trade finance functionality. 
                Each faucet request gives you 1000 USDT tokens for testing.
              </p>
              
              <div style={{ marginBottom: '30px' }}>
                <div style={{ fontSize: '16px', color: '#64748b', marginBottom: '8px' }}>
                  Current USDT Balance
                </div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10b981' }}>
                  {usdtBalance} USDT
                </div>
              </div>

              <button
                onClick={requestUSDTFromFaucet}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '18px 36px',
                  borderRadius: '15px',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  margin: '0 auto',
                  opacity: isLoading ? 0.7 : 1
                }}
              >
                {isLoading ? 'Requesting...' : 'Request Test USDT'}
                <DollarSign style={{ height: '20px', width: '20px' }} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
