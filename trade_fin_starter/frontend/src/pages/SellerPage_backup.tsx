"use client";

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Shield,
  Upload,
  CheckCircle,
  AlertCircle,
  Clock,
  DollarSign,
  Building2,
  User,
  FileText,
  ArrowRight,
  Calendar,
  X
} from 'lucide-react';
import { useFlareWallet } from '../contexts/FlareWalletContext';

interface Trade {
  id: string;
  buyer: string;
  amount: string;
  deadline: string;
  state: 'CREATED' | 'FUNDED' | 'BILL_SUBMITTED' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  billOfLadingHash?: string;
  fdcVerified?: boolean;
  description?: string;
}

interface BillOfLadingForm {
  name: string;
  lei: string;
  file: File | null;
}

export default function SellerPage() {
  const { account, balance, isConnected, connectWallet, setRole, currentRole } = useFlareWallet();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [showBLForm, setShowBLForm] = useState<string | null>(null);
  const [blForm, setBLForm] = useState<BillOfLadingForm>({
    name: 'SREE PALANI ANDAVAR AGROS PRIVATE LIMITED',
    lei: '894500Q32QG6KKGMMI95',
    file: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  // Set seller role when component mounts
  useEffect(() => {
    if (isConnected && currentRole !== 'seller') {
      setRole('seller');
    }
  }, [isConnected, currentRole, setRole]);

  // No mock trades - empty array initially
  useEffect(() => {
    if (isConnected && account) {
      // In production, this would load trades from smart contract
      // For now, start with empty array
      setTrades([]);
    }
  }, [isConnected, account]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        setBLForm(prev => ({ ...prev, file }));
      } else {
        alert('Please upload a JSON file');
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type === 'application/json' || file.name.endsWith('.json')) {
        setBLForm(prev => ({ ...prev, file }));
      } else {
        alert('Please upload a JSON file');
      }
    }
  };

  const handleSubmitBL = async (tradeId: string) => {
    if (!isConnected || !account) {
      alert('Please connect your wallet first');
      return;
    }

    if (!blForm.file) {
      alert('Please upload a JSON file');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // In production, this would:
      // 1. Upload file and generate hash
      // 2. Call TradeFinanceWeb2Json.addLEIRecord for LEI verification
      // 3. Call SimpleTradeEscrow.submitBillOfLading with the hash
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setTrades(prev => prev.map(trade => 
        trade.id === tradeId 
          ? { 
              ...trade, 
              state: 'BILL_SUBMITTED' as const,
              fdcVerified: true
            }
          : trade
      ));

      setShowBLForm(null);
      setBLForm({
        name: 'SREE PALANI ANDAVAR AGROS PRIVATE LIMITED',
        lei: '894500Q32QG6KKGMMI95',
        file: null
      });

      alert('Bill of Lading submitted successfully! Payment will be released automatically.');
    } catch (error) {
      console.error('Error submitting BL:', error);
      alert('Failed to submit Bill of Lading');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStateColor = (state: Trade['state']) => {
    switch (state) {
      case 'CREATED': return '#f97316';
      case 'FUNDED': return '#ec4899';
      case 'BILL_SUBMITTED': return '#8b5cf6';
      case 'COMPLETED': return '#10b981';
      case 'CANCELLED': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStateIcon = (state: Trade['state']) => {
    switch (state) {
      case 'CREATED': return <Clock style={{ width: '16px', height: '16px' }} />;
      case 'FUNDED': return <DollarSign style={{ width: '16px', height: '16px' }} />;
      case 'BILL_SUBMITTED': return <FileText style={{ width: '16px', height: '16px' }} />;
      case 'COMPLETED': return <CheckCircle style={{ width: '16px', height: '16px' }} />;
      case 'CANCELLED': return <AlertCircle style={{ width: '16px', height: '16px' }} />;
      default: return <Clock style={{ width: '16px', height: '16px' }} />;
    }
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
                Submit bills of lading and get paid instantly
              </p>
            </div>
          </div>

          {/* Connection Status - Show different content based on connection */}
          {!isConnected ? (
            // Not Connected Card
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
                Connect your wallet to access the seller interface, submit bills of lading, and get paid instantly.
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
            // Connected - Wallet Info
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

        {/* Only show the rest if connected */}
        {isConnected && (
          <>
            {/* Bill of Lading Form Modal */}
            {showBLForm && (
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
                        background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                        borderRadius: '15px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <FileText style={{ height: '24px', width: '24px', color: 'white' }} />
                      </div>
                      <div>
                        <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                          Submit Bill of Lading
                        </h2>
                        <p style={{ fontSize: '16px', color: '#6b7280', margin: 0 }}>
                          Trade #{showBLForm}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowBLForm(null)}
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

                  {/* Simplified Form Fields - Only Name and LEI */}
                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Company Name *
                    </label>
                    <input
                      type="text"
                      value={blForm.name}
                      onChange={(e) => setBLForm(prev => ({ ...prev, name: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '16px',
                        border: '2px solid #fce7e7',
                        borderRadius: '12px',
                        fontSize: '16px',
                        outline: 'none',
                        transition: 'border-color 0.2s ease',
                        boxSizing: 'border-box'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#ec4899'}
                      onBlur={(e) => e.target.style.borderColor = '#fce7e7'}
                    />
                  </div>

                  <div style={{ marginBottom: '32px' }}>
                    <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      LEI (Legal Entity Identifier) *
                    </label>
                    <input
                      type="text"
                      value={blForm.lei}
                      onChange={(e) => setBLForm(prev => ({ ...prev, lei: e.target.value }))}
                      style={{
                        width: '100%',
                        padding: '16px',
                        border: '2px solid #fce7e7',
                        borderRadius: '12px',
                        fontSize: '16px',
                        outline: 'none',
                        transition: 'border-color 0.2s ease',
                        boxSizing: 'border-box',
                        fontFamily: 'monospace'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#ec4899'}
                      onBlur={(e) => e.target.style.borderColor = '#fce7e7'}
                    />
                  </div>

                  {/* File Upload */}
                  <div style={{ marginBottom: '32px' }}>
                    <label style={{ display: 'block', fontSize: '16px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                      Upload JSON File *
                    </label>
                    <div
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      style={{
                        border: `3px dashed ${dragActive ? '#ec4899' : blForm.file ? '#10b981' : '#f9a8d4'}`,
                        borderRadius: '16px',
                        padding: '40px',
                        textAlign: 'center',
                        background: dragActive ? '#fdf2f8' : blForm.file ? '#f0fdf4' : '#fef7f7',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onClick={() => document.getElementById('fileInput')?.click()}
                    >
                      <input
                        id="fileInput"
                        type="file"
                        accept=".json"
                        onChange={handleFileInput}
                        style={{ display: 'none' }}
                      />
                      
                      {blForm.file ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                          <CheckCircle style={{ width: '32px', height: '32px', color: '#10b981' }} />
                          <div>
                            <div style={{ fontSize: '18px', fontWeight: '600', color: '#10b981' }}>
                              {blForm.file.name}
                            </div>
                            <div style={{ fontSize: '14px', color: '#6b7280' }}>
                              {(blForm.file.size / 1024).toFixed(1)} KB
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <Upload style={{ width: '48px', height: '48px', color: '#ec4899', margin: '0 auto 16px' }} />
                          <div style={{ fontSize: '18px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                            {dragActive ? 'Drop your JSON file here' : 'Drag & drop your JSON file here'}
                          </div>
                          <div style={{ fontSize: '14px', color: '#6b7280' }}>
                            or click to browse files
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setShowBLForm(null)}
                      style={{
                        background: 'none',
                        border: '2px solid #fce7e7',
                        color: '#6b7280',
                        fontWeight: '600',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontSize: '16px'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSubmitBL(showBLForm)}
                      disabled={isSubmitting || !blForm.file}
                      style={{
                        background: isSubmitting || !blForm.file ? '#94a3b8' : 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                        color: 'white',
                        fontWeight: 'bold',
                        padding: '12px 24px',
                        borderRadius: '12px',
                        border: 'none',
                        cursor: isSubmitting || !blForm.file ? 'not-allowed' : 'pointer',
                        fontSize: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit B/L'}
                      {!isSubmitting && <ArrowRight style={{ width: '16px', height: '16px' }} />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Trades List */}
            <div>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', marginBottom: '24px' }}>
                Your Trades ({trades.length})
              </h2>

              <div style={{
                background: 'rgba(255, 255, 255, 0.8)',
                borderRadius: '20px',
                padding: '60px',
                textAlign: 'center',
                border: '2px dashed #f9a8d4'
              }}>
                <Shield style={{ width: '60px', height: '60px', color: '#ec4899', margin: '0 auto 20px' }} />
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#6b7280', marginBottom: '12px' }}>
                  {trades.length === 0 ? 'No trades yet' : `${trades.length} Active Trades`}
                </h3>
                <p style={{ fontSize: '18px', color: '#6b7280' }}>
                  {trades.length === 0 
                    ? 'Waiting for buyers to create trades with your address'
                    : 'Your trades will appear here when buyers fund them'
                  }
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}