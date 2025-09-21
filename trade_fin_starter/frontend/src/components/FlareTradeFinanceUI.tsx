"use client";

import React from 'react';
import { 
  Wallet, 
  Building2, 
  TrendingUp, 
  Shield,
  ArrowRight,
  CheckCircle,
  DollarSign,
  Globe,
  FileText,
  Lock,
  Star,
  Zap
} from "lucide-react";

interface FlareTradeFinanceUIProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function FlareTradeFinanceUI({ onNavigate, currentPage }: FlareTradeFinanceUIProps) {
  const [isConnected, setIsConnected] = React.useState(false);
  const [account, setAccount] = React.useState<string | null>(null);
  const [balance, setBalance] = React.useState("0.00");
  const [isLoading, setIsLoading] = React.useState(false);

  const connectWallet = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsConnected(true);
      setAccount("0x742d35Cc6432C0532590F0dd92D5a4F7822BC43c");
      setBalance("127.45");
      setIsLoading(false);
    }, 1500);
  };

  const disconnect = () => {
    setIsConnected(false);
    setAccount(null);
    setBalance("0.00");
  };

  const handleNavigation = (page: string) => {
    // Remove wallet connection requirement - allow navigation to all pages
    onNavigate(page);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #fdf2f8 0%, #fce7f3 100%)' }}>
      {/* Header */}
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
          height: '100px',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 40px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{
              height: '60px',
              width: '60px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(236, 72, 153, 0.3)',
              cursor: 'pointer'
            }} onClick={() => handleNavigation('home')}>
              <Building2 style={{ height: '36px', width: '36px', color: 'white' }} />
            </div>
            <span style={{
              fontSize: '32px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              cursor: 'pointer'
            }} onClick={() => handleNavigation('home')}>
              Flare-XRPL Trade Finance
            </span>
          </div>

          <nav style={{ display: 'flex', alignItems: 'center', gap: '50px' }}>
            {[
              { name: 'Home', key: 'home' },
              { name: 'Marketplace', key: 'marketplace' }, 
              { name: 'Buyer', key: 'buyer' },
              { name: 'Seller', key: 'seller' },
              { name: 'XRP Yield', key: 'xrp-yield' }
            ].map((item) => (
              <button 
                key={item.key}
                onClick={() => handleNavigation(item.key)}
                style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: currentPage === item.key ? '#ec4899' : '#6b7280',
                  textDecoration: 'none',
                  transition: 'color 0.2s ease',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  borderBottom: currentPage === item.key ? '3px solid #ec4899' : 'none',
                  paddingBottom: '6px',
                  paddingTop: '6px'
                }} 
                onMouseOver={(e) => e.currentTarget.style.color = '#ec4899'} 
                onMouseOut={(e) => e.currentTarget.style.color = currentPage === item.key ? '#ec4899' : '#6b7280'}
              >
                {item.name} {isConnected && item.name.includes('er') && <span style={{ fontSize: '14px', color: '#f472b6' }}>({balance} C2FLR)</span>}
              </button>
            ))}
          </nav>

          {!isConnected ? (
            <button 
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                color: 'white',
                fontWeight: '700',
                padding: '20px 40px',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 32px rgba(236, 72, 153, 0.4)',
                fontSize: '20px'
              }}
              onClick={connectWallet}
              disabled={isLoading}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 12px 40px rgba(236, 72, 153, 0.6)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 32px rgba(236, 72, 153, 0.4)';
              }}
            >
              {isLoading ? 'Connecting...' : 'Connect Wallet'}
              <Wallet style={{ height: '24px', width: '24px' }} />
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ fontSize: '16px' }}>
                <div style={{ fontWeight: '700', color: '#1e293b' }}>Flare Coston2</div>
                <div style={{ color: '#6b7280' }}>
                  {account?.slice(0, 6)}...{account?.slice(-4)} • {balance} C2FLR
                </div>
              </div>
              <button 
                style={{
                  border: '2px solid #fce7e7',
                  background: 'white',
                  color: '#6b7280',
                  padding: '12px 20px',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onClick={disconnect}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = '#f9a8d4';
                  e.currentTarget.style.backgroundColor = '#fef7f7';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = '#fce7e7';
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '120px 40px', position: 'relative' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{
              marginBottom: '40px',
              background: 'linear-gradient(135deg, #fce7e7 0%, #fdf2f8 100%)',
              border: '2px solid #fbb6ce',
              borderRadius: '60px',
              padding: '16px 32px',
              fontSize: '18px',
              fontWeight: '600',
              color: '#be185d',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <Zap style={{ width: '20px', height: '20px' }} />
              Powered by Flare FDC + XRPL Settlement • Fully Regulated
            </div>
            
            <h1 style={{
              fontSize: '80px',
              fontWeight: 'bold',
              lineHeight: '1.1',
              marginBottom: '40px',
              color: '#1e293b'
            }}>
              <span style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                display: 'block'
              }}>
                Trade Finance
              </span>
              <span style={{
                fontSize: '40px',
                fontWeight: '600',
                color: '#6b7280',
                display: 'block',
                marginTop: '20px'
              }}>
                Real-World Data + Cross-Chain Liquidity
              </span>
              <span style={{
                fontSize: '32px',
                fontWeight: '500',
                color: '#ec4899',
                display: 'block',
                marginTop: '32px',
                maxWidth: '900px',
                margin: '32px auto 0'
              }}>
                Bill of Lading Verification with Instant USDT Settlement
              </span>
            </h1>
            
            <div style={{ marginTop: '60px', maxWidth: '1000px', margin: '60px auto 0' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', textAlign: 'left' }}>
                {[
                  'Transform bills of lading into instant liquidity using Flare\'s FDC verification',
                  'Access XRPL-backed settlement with automated compliance',
                  'Get paid faster with smart contracts that verify delivery automatically'
                ].map((text, index) => (
                  <div key={index} style={{
                    background: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '20px',
                    padding: '32px',
                    border: '2px solid rgba(236, 72, 153, 0.2)',
                    boxShadow: '0 12px 40px rgba(236, 72, 153, 0.15)'
                  }}>
                    <CheckCircle style={{ height: '40px', width: '40px', color: ['#10b981', '#ec4899', '#a855f7'][index], marginBottom: '20px' }} />
                    <span style={{ color: '#4b5563', fontWeight: '600', fontSize: '18px', lineHeight: '1.6' }}>{text}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div style={{ marginTop: '60px', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '30px', flexWrap: 'wrap' }}>
              <button onClick={() => handleNavigation('marketplace')} style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '20px 40px',
                borderRadius: '20px',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontSize: '22px',
                transition: 'all 0.3s ease',
                boxShadow: '0 10px 40px rgba(236, 72, 153, 0.4)'
              }} onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 15px 50px rgba(236, 72, 153, 0.6)';
              }} onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(236, 72, 153, 0.4)';
              }}>
                Start Trading
                <ArrowRight style={{ height: '24px', width: '24px' }} />
              </button>
              <button style={{
                border: '3px solid #fce7e7',
                background: 'rgba(255, 255, 255, 0.9)',
                color: '#6b7280',
                fontWeight: '700',
                padding: '20px 40px',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '22px',
                transition: 'all 0.3s ease'
              }} onMouseOver={(e) => {
                e.currentTarget.style.borderColor = '#ec4899';
                e.currentTarget.style.color = '#ec4899';
                e.currentTarget.style.transform = 'translateY(-3px)';
              }} onMouseOut={(e) => {
                e.currentTarget.style.borderColor = '#fce7e7';
                e.currentTarget.style.color = '#6b7280';
                e.currentTarget.style.transform = 'translateY(0)';
              }}>
                Watch Demo
              </button>
            </div>
            
            <div style={{ marginTop: '60px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '30px', fontSize: '16px' }}>
              <span style={{ color: '#6b7280', fontWeight: '600', fontSize: '18px' }}>Supports:</span>
              {[
                { text: 'USDT', color: '#10b981' },
                { text: 'C2FLR', color: '#ec4899' },
                { text: 'MetaMask', color: '#f59e0b' },
                { text: 'FDC Verified', color: '#a855f7' }
              ].map((badge, index) => (
                <div key={index} style={{
                  background: `${badge.color}20`,
                  color: badge.color,
                  border: `2px solid ${badge.color}40`,
                  padding: '12px 24px',
                  borderRadius: '60px',
                  fontWeight: '700',
                  fontSize: '16px'
                }}>
                  {badge.text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Background Effects */}
        <div style={{ position: 'absolute', top: '25%', left: '25%', width: '400px', height: '400px', background: '#ec4899', borderRadius: '50%', opacity: 0.1, filter: 'blur(60px)', animation: 'float 6s ease-in-out infinite' }}></div>
        <div style={{ position: 'absolute', top: '33%', right: '25%', width: '400px', height: '400px', background: '#a855f7', borderRadius: '50%', opacity: 0.1, filter: 'blur(60px)', animation: 'float 6s ease-in-out infinite 2s' }}></div>
        <div style={{ position: 'absolute', bottom: '25%', left: '33%', width: '400px', height: '400px', background: '#f472b6', borderRadius: '50%', opacity: 0.1, filter: 'blur(60px)', animation: 'float 6s ease-in-out infinite 4s' }}></div>
      </section>

      {/* User Types Section */}
      <section style={{ padding: '120px 40px' }} id="marketplace">
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ maxWidth: '800px', margin: '0 auto 100px', textAlign: 'center' }}>
            <h2 style={{
              fontSize: '56px',
              fontWeight: 'bold',
              color: '#1e293b',
              marginBottom: '30px'
            }}>
              Built for Every Trade Participant
            </h2>
            <p style={{
              fontSize: '24px',
              color: '#6b7280',
              lineHeight: '1.6'
            }}>
              Whether you're a buyer, seller, or yield provider,<br />
              Flare-XRPL provides specialized tools for your role.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '40px' }}>
            {/* Buyers Card */}
            <div style={{
              position: 'relative',
              background: 'white',
              borderRadius: '30px',
              padding: '40px',
              boxShadow: '0 25px 50px rgba(236, 72, 153, 0.15)',
              border: '2px solid #fce7e7',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }} onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-10px)';
              e.currentTarget.style.boxShadow = '0 40px 80px rgba(236, 72, 153, 0.2)';
            }} onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 25px 50px rgba(236, 72, 153, 0.15)';
            }}>
              <div style={{
                height: '80px',
                width: '80px',
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '30px',
                boxShadow: '0 10px 40px rgba(236, 72, 153, 0.3)'
              }}>
                <DollarSign style={{ height: '40px', width: '40px', color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>Buyers</h3>
              <p style={{ color: '#6b7280', marginBottom: '40px', lineHeight: '1.6', fontSize: '20px' }}>
                Create escrow contracts and pay sellers upon delivery verification through FDC.
              </p>
              
              <div style={{ marginBottom: '40px' }}>
                {[
                  'Create trade escrows with USDT',
                  'FDC-verified automatic payments',
                  'XRPL instant settlement',
                  'Global compliance built-in'
                ].map((feature, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div style={{
                      height: '30px',
                      width: '30px',
                      background: '#fce7e7',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <CheckCircle style={{ height: '20px', width: '20px', color: '#ec4899' }} />
                    </div>
                    <span style={{ color: '#4b5563', fontWeight: '600', fontSize: '18px' }}>{feature}</span>
                  </div>
                ))}
              </div>
              
              <button onClick={() => handleNavigation('buyer')} style={{
                width: '100%',
                background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '20px',
                borderRadius: '15px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontSize: '20px'
              }} onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(236, 72, 153, 0.4)';
              }} onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                Access Buyer Interface
              </button>
            </div>

            {/* Sellers Card */}
            <div style={{
              position: 'relative',
              background: 'white',
              borderRadius: '30px',
              padding: '40px',
              boxShadow: '0 25px 50px rgba(168, 85, 247, 0.15)',
              border: '3px solid #f3e8ff',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }} onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-10px)';
              e.currentTarget.style.boxShadow = '0 40px 80px rgba(168, 85, 247, 0.2)';
            }} onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 25px 50px rgba(168, 85, 247, 0.15)';
            }}>
              <div style={{
                position: 'absolute',
                top: '-20px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'linear-gradient(135deg, #ec4899 0%, #a855f7 100%)',
                color: 'white',
                padding: '12px 30px',
                borderRadius: '60px',
                fontSize: '16px',
                fontWeight: 'bold',
                boxShadow: '0 6px 20px rgba(236, 72, 153, 0.3)'
              }}>
                FDC Verified
              </div>
              <div style={{
                height: '80px',
                width: '80px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '30px',
                boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)'
              }}>
                <Shield style={{ height: '40px', width: '40px', color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>Sellers</h3>
              <p style={{ color: '#6b7280', marginBottom: '40px', lineHeight: '1.6', fontSize: '20px' }}>
                Submit bill of lading and get paid instantly via FDC verification and XRPL settlement.
              </p>
              
              <div style={{ marginBottom: '40px' }}>
                {[
                  'Submit bills of lading',
                  'Real-world data verification',
                  'Instant USDT payment',
                  'Delivery confirmation triggers'
                ].map((feature, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div style={{
                      height: '30px',
                      width: '30px',
                      background: '#f3e8ff',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <CheckCircle style={{ height: '20px', width: '20px', color: '#a855f7' }} />
                    </div>
                    <span style={{ color: '#4b5563', fontWeight: '600', fontSize: '18px' }}>{feature}</span>
                  </div>
                ))}
              </div>
              
              <button onClick={() => handleNavigation('seller')} style={{
                width: '100%',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '20px',
                borderRadius: '15px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontSize: '20px'
              }} onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(16, 185, 129, 0.4)';
              }} onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                Access Seller Interface
              </button>
            </div>

            {/* XRP Yield Providers Card */}
            <div style={{
              position: 'relative',
              background: 'white',
              borderRadius: '30px',
              padding: '40px',
              boxShadow: '0 25px 50px rgba(244, 114, 182, 0.15)',
              border: '2px solid #fce7e7',
              transition: 'all 0.3s ease',
              cursor: 'pointer'
            }} onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-10px)';
              e.currentTarget.style.boxShadow = '0 40px 80px rgba(244, 114, 182, 0.2)';
            }} onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 25px 50px rgba(244, 114, 182, 0.15)';
            }}>
              <div style={{
                height: '80px',
                width: '80px',
                background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
                borderRadius: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '30px',
                boxShadow: '0 10px 40px rgba(244, 114, 182, 0.3)'
              }}>
                <TrendingUp style={{ height: '40px', width: '40px', color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }}>XRP Yield Providers</h3>
              <p style={{ color: '#6b7280', marginBottom: '40px', lineHeight: '1.6', fontSize: '20px' }}>
                Provide liquidity backing and earn real yield from FTSO delegation plus trade finance fees.
              </p>
              
              <div style={{ marginBottom: '40px' }}>
                {[
                  'FTSO delegation rewards',
                  'Trade finance backing fees',
                  'Risk-adjusted yields',
                  'Live yield tracking'
                ].map((feature, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                    <div style={{
                      height: '30px',
                      width: '30px',
                      background: '#fce7e7',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <CheckCircle style={{ height: '20px', width: '20px', color: '#f472b6' }} />
                    </div>
                    <span style={{ color: '#4b5563', fontWeight: '600', fontSize: '18px' }}>{feature}</span>
                  </div>
                ))}
              </div>
              
              <button onClick={() => handleNavigation('xrp-yield')} style={{
                width: '100%',
                background: 'linear-gradient(135deg, #f472b6 0%, #ec4899 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '20px',
                borderRadius: '15px',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontSize: '20px'
              }} onMouseOver={(e) => {
                e.currentTarget.style.transform = 'scale(1.02)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(244, 114, 182, 0.4)';
              }} onMouseOut={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.boxShadow = 'none';
              }}>
                Start Earning Yield
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '120px 40px',
        background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          opacity: 0.2
        }}></div>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center', position: 'relative' }}>
          <h2 style={{
            fontSize: '56px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '30px'
          }}>
            Ready to Transform Your Trade Finance?
          </h2>
          <p style={{
            fontSize: '24px',
            color: 'rgba(255, 255, 255, 0.9)',
            marginBottom: '60px',
            maxWidth: '700px',
            margin: '0 auto 60px',
            lineHeight: '1.6'
          }}>
            Join the future of global trade with FDC verification and XRPL settlement. Start trading today.
          </p>
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '30px', flexWrap: 'wrap' }}>
            <button onClick={() => handleNavigation('marketplace')} style={{
              background: 'white',
              color: '#ec4899',
              fontWeight: 'bold',
              padding: '20px 40px',
              borderRadius: '15px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontSize: '22px',
              transition: 'all 0.3s ease',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
            }} onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px)';
              e.currentTarget.style.boxShadow = '0 15px 50px rgba(0, 0, 0, 0.3)';
            }} onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.2)';
            }}>
              Start Free Trial
              <ArrowRight style={{ height: '24px', width: '24px' }} />
            </button>
            <button style={{
              border: '3px solid rgba(255, 255, 255, 0.4)',
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              fontWeight: '700',
              padding: '20px 40px',
              borderRadius: '15px',
              cursor: 'pointer',
              fontSize: '22px',
              transition: 'all 0.3s ease',
              backdropFilter: 'blur(10px)'
            }} onMouseOver={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.6)';
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
            }} onMouseOut={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            }}>
              Schedule Demo
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '80px 40px', background: '#1e293b', color: 'white' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '60px', marginBottom: '60px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{
                  height: '50px',
                  width: '50px',
                  borderRadius: '15px',
                  background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Building2 style={{ height: '30px', width: '30px', color: 'white' }} />
                </div>
                <span style={{ fontSize: '24px', fontWeight: 'bold' }}>Flare-XRPL</span>
              </div>
              <p style={{ color: '#94a3b8', fontSize: '18px' }}>Trade Finance Revolution</p>
            </div>

            {[
              {
                title: 'Platform',
                links: ['Marketplace', 'FDC Verification', 'XRPL Settlement', 'Yield Management']
              },
              {
                title: 'Resources',
                links: ['Trade Finance Guide', 'FDC Documentation', 'XRPL Integration', 'API Docs']
              },
              {
                title: 'Support',
                links: ['Help Center', 'Privacy Policy', 'Terms of Service']
              }
            ].map((section, index) => (
              <div key={index}>
                <h3 style={{ fontWeight: 'bold', fontSize: '22px', marginBottom: '30px' }}>{section.title}</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a href="#" style={{
                        color: '#94a3b8',
                        textDecoration: 'none',
                        transition: 'color 0.2s ease',
                        fontSize: '18px'
                      }} onMouseOver={(e) => e.currentTarget.style.color = '#f472b6'} onMouseOut={(e) => e.currentTarget.style.color = '#94a3b8'}>
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ borderTop: '1px solid #334155', paddingTop: '40px', textAlign: 'center', color: '#94a3b8' }}>
            <p style={{ fontSize: '16px' }}>
              &copy; 2024 Flare-XRPL Trade Finance. Built on Flare Network with XRPL settlement for global trade.
            </p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }
      `}</style>
    </div>
  );
}