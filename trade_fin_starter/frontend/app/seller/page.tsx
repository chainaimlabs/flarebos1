"use client";

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  FileText, 
  CheckCircle, 
  Clock,
  Building2,
  ArrowRight,
  AlertTriangle,
  Upload,
  Wallet,
  User,
  Hash,
  DollarSign
} from "lucide-react";
import { useFlareWallet } from '../../src/contexts/FlareWalletContext';

export default function SellerPage() {
  const { 
    isConnected, 
    account, 
    balance, 
    connectWallet, 
    connectionStatus,
    switchToFlareCoston2 
  } = useFlareWallet();

  const [activeTab, setActiveTab] = useState('profile');
  const [trades, setTrades] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Seller profile state
  const [sellerProfile, setSellerProfile] = useState({
    companyName: '',
    lei: '',
    isLEIVerified: false,
    contactEmail: '',
    businessType: ''
  });

  // Bill of Lading submission state
  const [blForm, setBLForm] = useState({
    tradeId: '',
    blNumber: '',
    blHash: '',
    containerNumber: '',
    portOfLoading: '',
    portOfDischarge: '',
    cargoDescription: ''
  });

  const handleProfileChange = (field: string, value: string) => {
    setSellerProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleBLFormChange = (field: string, value: string) => {
    setBLForm(prev => ({ ...prev, [field]: value }));
  };

  const verifyLEI = async () => {
    if (!sellerProfile.lei) {
      alert('Please enter your LEI number');
      return;
    }

    setIsLoading(true);
    try {
      // Here you would interact with the TradeFinanceWeb2Json contract
      console.log('Verifying LEI:', sellerProfile.lei);
      
      // Simulate LEI verification through FDC
      // In production, this would call the addLEIRecord function
      setTimeout(() => {
        setSellerProfile(prev => ({ ...prev, isLEIVerified: true }));
        alert('LEI verified successfully!');
        setIsLoading(false);
      }, 2000);
      
    } catch (error) {
      console.error('Error verifying LEI:', error);
      alert('Failed to verify LEI');
      setIsLoading(false);
    }
  };

  const submitBillOfLading = async () => {
    if (!blForm.blNumber || !blForm.blHash) {
      alert('Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    try {
      // Here you would interact with the SimpleTradeEscrow contract
      console.log('Submitting Bill of Lading:', blForm);
      
      // Simulate BL submission
      const newTrade = {
        id: blForm.tradeId || Date.now(),
        blNumber: blForm.blNumber,
        blHash: blForm.blHash,
        containerNumber: blForm.containerNumber,
        status: 'BL_SUBMITTED',
        submittedAt: new Date().toISOString()
      };
      
      setTrades(prev => [...prev, newTrade]);
      setBLForm({
        tradeId: '',
        blNumber: '',
        blHash: '',
        containerNumber: '',
        portOfLoading: '',
        portOfDischarge: '',
        cargoDescription: ''
      });
      
      alert('Bill of Lading submitted successfully!');
    } catch (error) {
      console.error('Error submitting BL:', error);
      alert('Failed to submit Bill of Lading');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isConnected) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', padding: '80px 40px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{
            background: 'white',
            borderRadius: '30px',
            padding: '60px',
            boxShadow: '0 25px 50px rgba(0, 0, 0, 0.15)'
          }}>
            <div style={{
              height: '80px',
              width: '80px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 30px',
              boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)'
            }}>
              <Shield style={{ height: '40px', width: '40px', color: 'white' }} />
            </div>
            
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>
              Seller Dashboard
            </h1>
            <p style={{ fontSize: '20px', color: '#64748b', marginBottom: '40px' }}>
              Connect your wallet to access seller functionality
            </p>
            
            <button 
              onClick={connectWallet}
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '20px 40px',
                borderRadius: '15px',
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
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', padding: '80px 40px' }}>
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
              Please switch to Flare Coston2 network to continue
            </p>
            
            <button 
              onClick={switchToFlareCoston2}
              style={{
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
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
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', padding: '40px' }}>
      {/* Header */}
      <div style={{ maxWidth: '1400px', margin: '0 auto 40px' }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '30px 40px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              height: '60px',
              width: '60px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              borderRadius: '15px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Shield style={{ height: '30px', width: '30px', color: 'white' }} />
            </div>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e293b', margin: 0 }}>
                Seller Dashboard
              </h1>
              <p style={{ fontSize: '16px', color: '#64748b', margin: 0 }}>
                Submit bills of lading and manage trades
              </p>
            </div>
          </div>
          
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
              Connected as Seller
            </div>
            <div style={{ fontSize: '16px', fontWeight: '600', color: '#1e293b' }}>
              {account?.slice(0, 6)}...{account?.slice(-4)}
            </div>
            <div style={{ fontSize: '14px', color: '#10b981', fontWeight: '600' }}>
              {balance} C2FLR
            </div>
            {sellerProfile.isLEIVerified && (
              <div style={{ 
                fontSize: '12px', 
                color: '#059669', 
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                justifyContent: 'flex-end',
                marginTop: '4px'
              }}>
                <CheckCircle style={{ height: '14px', width: '14px' }} />
                LEI Verified
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Navigation Tabs */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{
            display: 'flex',
            gap: '8px',
            background: 'white',
            padding: '8px',
            borderRadius: '15px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)'
          }}>
            {[
              { id: 'profile', label: 'Company Profile', icon: User },
              { id: 'submit', label: 'Submit B/L', icon: Upload },
              { id: 'trades', label: 'My Submissions', icon: FileText }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  flex: 1,
                  padding: '16px 24px',
                  borderRadius: '12px',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.2s ease',
                  background: activeTab === id 
                    ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' 
                    : 'transparent',
                  color: activeTab === id ? 'white' : '#64748b'
                }}
              >
                <Icon style={{ height: '20px', width: '20px' }} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Company Profile Tab */}
        {activeTab === 'profile' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '30px' }}>
              Company Profile & LEI Verification
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Company Name
                </label>
                <input
                  type="text"
                  value={sellerProfile.companyName}
                  onChange={(e) => handleProfileChange('companyName', e.target.value)}
                  placeholder="Your Company Ltd."
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Legal Entity Identifier (LEI)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={sellerProfile.lei}
                    onChange={(e) => handleProfileChange('lei', e.target.value)}
                    placeholder="213800ABCDEFGHIJK123"
                    disabled={sellerProfile.isLEIVerified}
                    style={{
                      width: '100%',
                      padding: '16px',
                      paddingRight: '50px',
                      fontSize: '16px',
                      border: `2px solid ${sellerProfile.isLEIVerified ? '#10b981' : '#e5e7eb'}`,
                      borderRadius: '12px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease',
                      background: sellerProfile.isLEIVerified ? '#f0fdf4' : 'white'
                    }}
                    onFocus={(e) => !sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                    onBlur={(e) => !sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                  />
                  {sellerProfile.isLEIVerified && (
                    <CheckCircle style={{ 
                      position: 'absolute', 
                      right: '16px', 
                      top: '50%', 
                      transform: 'translateY(-50%)',
                      height: '20px', 
                      width: '20px', 
                      color: '#10b981' 
                    }} />
                  )}
                </div>
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Business Type
                </label>
                <select
                  value={sellerProfile.businessType}
                  onChange={(e) => handleProfileChange('businessType', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    background: 'white'
                  }}
                >
                  <option value="">Select business type</option>
                  <option value="manufacturer">Manufacturer</option>
                  <option value="exporter">Exporter</option>
                  <option value="trader">Trader</option>
                  <option value="distributor">Distributor</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Contact Email
                </label>
                <input
                  type="email"
                  value={sellerProfile.contactEmail}
                  onChange={(e) => handleProfileChange('contactEmail', e.target.value)}
                  placeholder="contact@company.com"
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#10b981'}
                  onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            </div>

            {!sellerProfile.isLEIVerified && (
              <button
                onClick={verifyLEI}
                disabled={isLoading || !sellerProfile.lei}
                style={{
                  marginTop: '30px',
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
                  opacity: isLoading ? 0.7 : 1
                }}
              >
                {isLoading ? 'Verifying...' : 'Verify LEI with FDC'}
                <Shield style={{ height: '20px', width: '20px' }} />
              </button>
            )}

            {sellerProfile.isLEIVerified && (
              <div style={{
                marginTop: '30px',
                background: '#f0fdf4',
                border: '2px solid #bbf7d0',
                borderRadius: '15px',
                padding: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <CheckCircle style={{ height: '24px', width: '24px', color: '#059669' }} />
                <span style={{ fontSize: '16px', color: '#059669', fontWeight: '600' }}>
                  LEI successfully verified through Flare FDC
                </span>
              </div>
            )}
          </div>
        )}

        {/* Submit Bill of Lading Tab */}
        {activeTab === 'submit' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '30px' }}>
              Submit Bill of Lading
            </h2>

            {!sellerProfile.isLEIVerified && (
              <div style={{
                background: '#fef3c7',
                border: '2px solid #fcd34d',
                borderRadius: '15px',
                padding: '20px',
                marginBottom: '30px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <AlertTriangle style={{ height: '24px', width: '24px', color: '#d97706' }} />
                <span style={{ fontSize: '16px', color: '#d97706', fontWeight: '600' }}>
                  Please verify your LEI in the Company Profile tab before submitting bills of lading
                </span>
              </div>
            )}
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Trade ID
                </label>
                <input
                  type="text"
                  value={blForm.tradeId}
                  onChange={(e) => handleBLFormChange('tradeId', e.target.value)}
                  placeholder="12345"
                  disabled={!sellerProfile.isLEIVerified}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                  }}
                  onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Bill of Lading Number
                </label>
                <input
                  type="text"
                  value={blForm.blNumber}
                  onChange={(e) => handleBLFormChange('blNumber', e.target.value)}
                  placeholder="BL-2024-001234"
                  disabled={!sellerProfile.isLEIVerified}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                  }}
                  onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Document Hash
                </label>
                <input
                  type="text"
                  value={blForm.blHash}
                  onChange={(e) => handleBLFormChange('blHash', e.target.value)}
                  placeholder="0x123abc456def..."
                  disabled={!sellerProfile.isLEIVerified}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                  }}
                  onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Container Number
                </label>
                <input
                  type="text"
                  value={blForm.containerNumber}
                  onChange={(e) => handleBLFormChange('containerNumber', e.target.value)}
                  placeholder="TCLU1234567"
                  disabled={!sellerProfile.isLEIVerified}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                  }}
                  onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Port of Loading
                </label>
                <input
                  type="text"
                  value={blForm.portOfLoading}
                  onChange={(e) => handleBLFormChange('portOfLoading', e.target.value)}
                  placeholder="Shanghai Port"
                  disabled={!sellerProfile.isLEIVerified}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                  }}
                  onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>

              <div>
                <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                  Port of Discharge
                </label>
                <input
                  type="text"
                  value={blForm.portOfDischarge}
                  onChange={(e) => handleBLFormChange('portOfDischarge', e.target.value)}
                  placeholder="Rotterdam Port"
                  disabled={!sellerProfile.isLEIVerified}
                  style={{
                    width: '100%',
                    padding: '16px',
                    fontSize: '16px',
                    border: '2px solid #e5e7eb',
                    borderRadius: '12px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease',
                    background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                  }}
                  onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                  onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
                />
              </div>
            </div>

            <div style={{ marginTop: '30px' }}>
              <label style={{ fontSize: '18px', fontWeight: '600', color: '#374151', display: 'block', marginBottom: '12px' }}>
                Cargo Description
              </label>
              <textarea
                value={blForm.cargoDescription}
                onChange={(e) => handleBLFormChange('cargoDescription', e.target.value)}
                placeholder="Electronics components, 500 units..."
                rows={4}
                disabled={!sellerProfile.isLEIVerified}
                style={{
                  width: '100%',
                  padding: '16px',
                  fontSize: '16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '12px',
                  outline: 'none',
                  transition: 'border-color 0.2s ease',
                  resize: 'vertical',
                  background: !sellerProfile.isLEIVerified ? '#f9fafb' : 'white'
                }}
                onFocus={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#10b981')}
                onBlur={(e) => sellerProfile.isLEIVerified && (e.target.style.borderColor = '#e5e7eb')}
              />
            </div>

            <button
              onClick={submitBillOfLading}
              disabled={isLoading || !sellerProfile.isLEIVerified || !blForm.blNumber || !blForm.blHash}
              style={{
                marginTop: '30px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '18px 36px',
                borderRadius: '15px',
                border: 'none',
                cursor: isLoading || !sellerProfile.isLEIVerified ? 'not-allowed' : 'pointer',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                opacity: isLoading || !sellerProfile.isLEIVerified ? 0.7 : 1
              }}
            >
              {isLoading ? 'Submitting...' : 'Submit Bill of Lading'}
              <Upload style={{ height: '20px', width: '20px' }} />
            </button>
          </div>
        )}

        {/* My Submissions Tab */}
        {activeTab === 'trades' && (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1e293b', marginBottom: '30px' }}>
              My Bill of Lading Submissions
            </h2>
            
            {trades.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <FileText style={{ height: '60px', width: '60px', color: '#94a3b8', margin: '0 auto 20px' }} />
                <p style={{ fontSize: '18px', color: '#64748b' }}>
                  No bills of lading submitted yet. Submit your first B/L to get started.
                </p>
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '20px' }}>
                {trades.map((trade) => (
                  <div key={trade.id} style={{
                    border: '2px solid #f1f5f9',
                    borderRadius: '15px',
                    padding: '24px',
                    background: '#fafbfc'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                      <div>
                        <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1e293b', marginBottom: '8px' }}>
                          B/L: {trade.blNumber}
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '16px' }}>
                          Trade ID: {trade.id}
                        </p>
                      </div>
                      <div style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        background: '#dcfce7',
                        color: '#166534'
                      }}>
                        {trade.status}
                      </div>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>Container</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>{trade.containerNumber}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>Document Hash</div>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b', fontFamily: 'monospace' }}>
                          {trade.blHash?.slice(0, 10)}...{trade.blHash?.slice(-6)}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>Submitted</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>
                          {new Date(trade.submittedAt).toLocaleDateString()}
                        </div>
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