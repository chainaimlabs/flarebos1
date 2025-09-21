"use client";

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  User,
  ArrowRight,
  X,
  Play,
  Package,
  ExternalLink
} from 'lucide-react';
import { useFlareWallet } from '../contexts/FlareWalletContext';
import { enhancedContractService, EnhancedTrade } from '../contracts/EnhancedContractService';
import { TRADE_STATES } from '../contracts/config';

interface ExecuteForm {
  leiId: string;
  leiName: string;
  instrumentType: string;
}

export default function SellerPage() {
  const { account, balance, isConnected, connectWallet } = useFlareWallet();
  const [trades, setTrades] = useState<EnhancedTrade[]>([]);
  const [showExecuteForm, setShowExecuteForm] = useState<string | null>(null);
  const [executeForm, setExecuteForm] = useState<ExecuteForm>({
    leiId: '894500Q32QG6KKGMMI95',
    leiName: 'SREE PALANI ANDAVAR AGROS PRIVATE LIMITED',
    instrumentType: 'BL-1001-VALID-1'
  });
  const [isExecuting, setIsExecuting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  // Load trades from blockchain
  const loadTrades = async () => {
    if (!isConnected || !account) return;
    
    setIsLoading(true);
    try {
      console.log('Loading trades for seller:', account);
      const sellerTrades = await enhancedContractService.getTradesBySellerAddress(account);
      console.log('Loaded trades:', sellerTrades);
      setTrades(sellerTrades);
    } catch (error) {
      console.error('Error loading trades:', error);
      setTrades([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load trades when connected
  useEffect(() => {
    if (isConnected && account) {
      loadTrades();
    }
  }, [isConnected, account]);

  const handleExecuteTrade = async (tradeId: string) => {
    if (!isConnected || !account) {
      alert('Please connect your wallet first');
      return;
    }

    if (!executeForm.leiId || !executeForm.leiName || !executeForm.instrumentType) {
      alert('Please fill in all required fields');
      return;
    }

    setIsExecuting(true);
    setLastTxHash(null);
    
    try {
      console.log('Executing trade on blockchain:', {
        tradeId,
        leiId: executeForm.leiId,
        leiName: executeForm.leiName,
        instrumentType: executeForm.instrumentType
      });

      const tx = await enhancedContractService.executeTrade(
        parseInt(tradeId),
        executeForm.leiId,
        executeForm.leiName,
        executeForm.instrumentType
      );

      console.log('Transaction sent:', tx.hash);
      setLastTxHash(tx.hash);

      // Wait for transaction confirmation
      console.log('Waiting for transaction confirmation...');
      await tx.wait();
      console.log('Transaction confirmed!');
      
      setShowExecuteForm(null);
      
      // Reload trades to show updated state
      await loadTrades();
      
    } catch (error) {
      console.error('Error executing trade:', error);
      alert(`Failed to execute trade: ${error.message}`);
    } finally {
      setIsExecuting(false);
    }
  };

  const getStateColor = (state: number) => {
    switch (state) {
      case TRADE_STATES.CREATED: return '#f97316';
      case TRADE_STATES.EXECUTED: return '#8b5cf6';
      case TRADE_STATES.FUNDED: return '#ec4899';
      case TRADE_STATES.SETTLED: return '#06b6d4';
      case TRADE_STATES.COMPLETED: return '#10b981';
      case TRADE_STATES.CANCELLED: return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStateIcon = (state: number) => {
    switch (state) {
      case TRADE_STATES.CREATED: return <Clock style={{ width: '16px', height: '16px' }} />;
      case TRADE_STATES.EXECUTED: return <Package style={{ width: '16px', height: '16px' }} />;
      case TRADE_STATES.FUNDED: return <DollarSign style={{ width: '16px', height: '16px' }} />;
      case TRADE_STATES.SETTLED: return <CheckCircle style={{ width: '16px', height: '16px' }} />;
      case TRADE_STATES.COMPLETED: return <CheckCircle style={{ width: '16px', height: '16px' }} />;
      case TRADE_STATES.CANCELLED: return <AlertCircle style={{ width: '16px', height: '16px' }} />;
      default: return <Clock style={{ width: '16px', height: '16px' }} />;
    }
  };

  const getStateText = (state: number) => {
    switch (state) {
      case TRADE_STATES.CREATED: return 'Ready to Execute';
      case TRADE_STATES.EXECUTED: return 'Executed - Awaiting Funding';
      case TRADE_STATES.FUNDED: return 'Funded by Financier';
      case TRADE_STATES.SETTLED: return 'Settled by Buyer';
      case TRADE_STATES.COMPLETED: return 'Completed';
      case TRADE_STATES.CANCELLED: return 'Cancelled';
      default: return 'Unknown';
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fef7f7 0%, #fce7e7 100%)', padding: '40px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
            <div style={{
              height: '60px',
              width: '60px',
              background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
              borderRadius: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(236, 72, 153, 0.3)'
            }}>
              <Shield style={{ height: '30px', width: '30px', color: 'white' }} />
            </div>
            <div>
              <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                Seller Dashboard
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280', margin: 0 }}>
                Execute trades and mint RWA NFTs for trade finance
              </p>
            </div>
          </div>

          {/* Connection Status */}
          {!isConnected ? (
            <div style={{
              background: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              border: '3px solid rgba(236, 72, 153, 0.3)',
              borderRadius: '20px',
              padding: '40px',
              textAlign: 'center',
              boxShadow: '0 15px 50px rgba(236, 72, 153, 0.2)'
            }}>
              <div style={{
                height: '80px',
                width: '80px',
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
                boxShadow: '0 10px 40px rgba(236, 72, 153, 0.3)'
              }}>
                <Wallet style={{ height: '40px', width: '40px', color: 'white' }} />
              </div>
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '16px' }}>
                Wallet Not Connected
              </h2>
              <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '32px', maxWidth: '500px', margin: '0 auto 32px' }}>
                Connect your wallet to access the seller interface and execute trades.
              </p>
              <button
                onClick={connectWallet}
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '20px 40px',
                  borderRadius: '20px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '12px',
                  boxShadow: '0 8px 32px rgba(236, 72, 153, 0.4)',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 12px 40px rgba(236, 72, 153, 0.6)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 32px rgba(236, 72, 153, 0.4)';
                }}
              >
                <Wallet style={{ width: '24px', height: '24px' }} />
                Connect Wallet
              </button>
            </div>
          ) : (
            <div style={{
              background: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(236, 72, 153, 0.1)',
              borderRadius: '20px',
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  height: '50px',
                  width: '50px',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <User style={{ height: '24px', width: '24px', color: 'white' }} />
                </div>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b' }}>
                    Seller Account
                    <span style={{ 
                      marginLeft: '12px', 
                      fontSize: '14px', 
                      background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                      color: 'white',
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontWeight: '600'
                    }}>
                      SELLER ROLE
                    </span>
                  </div>
                  <div style={{ fontSize: '16px', color: '#6b7280', fontFamily: 'monospace' }}>
                    {account?.slice(0, 8)}...{account?.slice(-6)}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280' }}>Available Balance</div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#ec4899' }}>
                    {balance} C2FLR
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Execute Trade Form Modal */}
        {showExecuteForm && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              background: 'white',
              borderRadius: '25px',
              padding: '40px',
              maxWidth: '600px',
              width: '100%',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    height: '50px',
                    width: '50px',
                    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                    borderRadius: '15px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Play style={{ height: '24px', width: '24px', color: 'white' }} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                      Execute Trade
                    </h2>
                    <p style={{ fontSize: '16px', color: '#6b7280', margin: 0 }}>
                      Trade #{showExecuteForm} - Mint RWA NFT
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowExecuteForm(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '24px',
                    cursor: 'pointer',
                    color: '#6b7280',
                    padding: '8px'
                  }}
                >
                  <X style={{ width: '24px', height: '24px' }} />
                </button>
              </div>

              {/* Transaction Status */}
              {lastTxHash && (
                <div style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: 'white',
                  padding: '16px',
                  borderRadius: '12px',
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  <CheckCircle style={{ width: '20px', height: '20px' }} />
                  <div>
                    <div style={{ fontWeight: '600' }}>Transaction Sent!</div>
                    <div style={{ fontSize: '14px', opacity: 0.9 }}>
                      <a 
                        href={`https://coston2-explorer.flare.network/tx/${lastTxHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'white', textDecoration: 'underline', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        View on Explorer <ExternalLink style={{ width: '12px', height: '12px' }} />
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* LEI ID Field */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  LEI ID (Legal Entity Identifier) *
                </label>
                <input
                  type="text"
                  value={executeForm.leiId}
                  onChange={(e) => setExecuteForm(prev => ({ ...prev, leiId: e.target.value }))}
                  placeholder="894500Q32QG6KKGMMI95"
                  style={{
                    width: '100%',
                    padding: '16px',
                    border: '2px solid #f3e8ff',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
                  onBlur={(e) => e.target.style.borderColor = '#f3e8ff'}
                />
              </div>

              {/* LEI Name Field */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Company Name *
                </label>
                <input
                  type="text"
                  value={executeForm.leiName}
                  onChange={(e) => setExecuteForm(prev => ({ ...prev, leiName: e.target.value }))}
                  placeholder="SREE PALANI ANDAVAR AGROS PRIVATE LIMITED"
                  style={{
                    width: '100%',
                    padding: '16px',
                    border: '2px solid #f3e8ff',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
                  onBlur={(e) => e.target.style.borderColor = '#f3e8ff'}
                />
              </div>

              {/* Instrument Type Field */}
              <div style={{ marginBottom: '32px' }}>
                <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                  Bill of Lading Type *
                </label>
                <select
                  value={executeForm.instrumentType}
                  onChange={(e) => setExecuteForm(prev => ({ ...prev, instrumentType: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '16px',
                    border: '2px solid #f3e8ff',
                    borderRadius: '12px',
                    fontSize: '16px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    boxSizing: 'border-box',
                    fontFamily: 'monospace'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#8b5cf6'}
                  onBlur={(e) => e.target.style.borderColor = '#f3e8ff'}
                >
                  <option value="BL-1001-VALID-1">BL-1001-VALID-1 (Valid Clean B/L)</option>
                  <option value="BL-1002-BAD-2">BL-1002-BAD-2 (Discrepant B/L)</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setShowExecuteForm(null)}
                  disabled={isExecuting}
                  style={{
                    background: 'none',
                    border: '2px solid #f3e8ff',
                    color: '#6b7280',
                    fontWeight: '600',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    cursor: isExecuting ? 'not-allowed' : 'pointer',
                    fontSize: '16px',
                    opacity: isExecuting ? 0.5 : 1
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleExecuteTrade(showExecuteForm)}
                  disabled={isExecuting || !executeForm.leiId || !executeForm.leiName || !executeForm.instrumentType}
                  style={{
                    background: isExecuting || !executeForm.leiId || !executeForm.leiName || !executeForm.instrumentType 
                      ? '#94a3b8' 
                      : 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                    color: 'white',
                    fontWeight: 'bold',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    border: 'none',
                    cursor: isExecuting || !executeForm.leiId || !executeForm.leiName || !executeForm.instrumentType 
                      ? 'not-allowed' 
                      : 'pointer',
                    fontSize: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  {isExecuting ? 'Executing...' : 'Execute & Mint NFT'}
                  {!isExecuting && <ArrowRight style={{ width: '16px', height: '16px' }} />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Only show trades if connected */}
        {isConnected && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                Your Trades ({trades.length})
              </h2>
              <button
                onClick={loadTrades}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                  color: 'white',
                  fontWeight: '600',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: 'none',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  fontSize: '14px',
                  opacity: isLoading ? 0.7 : 1
                }}
              >
                {isLoading ? 'Loading...' : 'Refresh'}
              </button>
            </div>

            {isLoading ? (
              <div style={{
                background: 'rgba(255, 255, 255, 0.8)',
                borderRadius: '20px',
                padding: '60px',
                textAlign: 'center',
                border: '2px dashed #f9a8d4'
              }}>
                <div style={{ fontSize: '18px', color: '#6b7280' }}>
                  Loading trades from blockchain...
                </div>
              </div>
            ) : trades.length === 0 ? (
              <div style={{
                background: 'rgba(255, 255, 255, 0.8)',
                borderRadius: '20px',
                padding: '60px',
                textAlign: 'center',
                border: '2px dashed #f9a8d4'
              }}>
                <Shield style={{ width: '60px', height: '60px', color: '#ec4899', margin: '0 auto 20px' }} />
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#6b7280', marginBottom: '12px' }}>
                  No trades yet
                </h3>
                <p style={{ fontSize: '18px', color: '#6b7280' }}>
                  Waiting for buyers to create trades with your address
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '24px' }}>
                {trades.map((trade) => (
                  <div
                    key={trade.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.9)',
                      backdropFilter: 'blur(10px)',
                      border: '2px solid rgba(236, 72, 153, 0.1)',
                      borderRadius: '20px',
                      padding: '32px',
                      boxShadow: '0 10px 40px rgba(236, 72, 153, 0.1)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                            Trade #{trade.id}
                          </h3>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: getStateColor(trade.state),
                            color: 'white',
                            padding: '6px 12px',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: '600'
                          }}>
                            {getStateIcon(trade.state)}
                            {getStateText(trade.state)}
                          </div>
                        </div>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                          <div>
                            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: '600' }}>Amount</div>
                            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ec4899' }}>
                              ${parseFloat(trade.amount).toLocaleString()} USDT
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: '600' }}>Buyer</div>
                            <div style={{ fontSize: '16px', color: '#1e293b', fontFamily: 'monospace' }}>
                              {trade.buyer.slice(0, 8)}...{trade.buyer.slice(-6)}
                            </div>
                          </div>
                          <div>
                            <div style={{ fontSize: '14px', color: '#6b7280', fontWeight: '600' }}>Deadline</div>
                            <div style={{ fontSize: '16px', color: '#1e293b' }}>
                              {formatDate(trade.deadline)}
                            </div>
                          </div>
                        </div>

                        {/* Show RWA NFT details if executed */}
                        {trade.state !== TRADE_STATES.CREATED && trade.instrumentTokenId > 0 && (
                          <div style={{
                            background: 'linear-gradient(135deg, #f3e8ff 0%, #ede9fe 100%)',
                            padding: '20px',
                            borderRadius: '16px',
                            marginBottom: '20px'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                              <Package style={{ width: '20px', height: '20px', color: '#8b5cf6' }} />
                              <span style={{ fontSize: '16px', fontWeight: '600', color: '#8b5cf6' }}>
                                RWA NFT #{trade.instrumentTokenId}
                              </span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
                              <div>
                                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>LEI ID</div>
                                <div style={{ fontSize: '14px', color: '#1e293b', fontFamily: 'monospace' }}>{trade.leiId}</div>
                              </div>
                              <div>
                                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>Company</div>
                                <div style={{ fontSize: '14px', color: '#1e293b' }}>{trade.leiName}</div>
                              </div>
                              <div>
                                <div style={{ fontSize: '12px', color: '#6b7280', fontWeight: '600' }}>Type</div>
                                <div style={{ fontSize: '14px', color: '#1e293b', fontFamily: 'monospace' }}>{trade.instrumentType}</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Button */}
                      <div style={{ marginLeft: '20px' }}>
                        {trade.state === TRADE_STATES.CREATED && (
                          <button
                            onClick={() => setShowExecuteForm(trade.id.toString())}
                            style={{
                              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                              color: 'white',
                              fontWeight: 'bold',
                              padding: '12px 24px',
                              borderRadius: '12px',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '16px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              boxShadow: '0 4px 16px rgba(139, 92, 246, 0.3)',
                              transition: 'all 0.3s ease'
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.4)';
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = '0 4px 16px rgba(139, 92, 246, 0.3)';
                            }}
                          >
                            <Play style={{ width: '16px', height: '16px' }} />
                            Execute Trade
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
