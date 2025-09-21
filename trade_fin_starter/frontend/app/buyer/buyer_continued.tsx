            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <RefreshCcw style={{ height: '60px', width: '60px', color: '#94a3b8', margin: '0 auto 20px', animation: 'spin 1s linear infinite' }} />
                <p style={{ fontSize: '18px', color: '#64748b' }}>
                  Loading trades from blockchain...
                </p>
              </div>
            ) : trades.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <FileText style={{ height: '60px', width: '60px', color: '#94a3b8', margin: '0 auto 20px' }} />
                <p style={{ fontSize: '18px', color: '#64748b' }}>
                  No trades found on the blockchain. Create your first trade to get started.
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
                          Trade #{trade.id}
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '16px' }}>
                          Created on {formatDate(trade.createdAt)}
                        </p>
                      </div>
                      <div style={{
                        padding: '8px 16px',
                        borderRadius: '20px',
                        fontSize: '14px',
                        fontWeight: '600',
                        background: trade.state === 0 ? '#fef3c7' : 
                                   trade.state === 1 ? '#dbeafe' :
                                   trade.state === 2 ? '#fbbf24' :
                                   trade.state === 3 ? '#dcfce7' : '#fecaca',
                        color: trade.state === 0 ? '#d97706' :
                               trade.state === 1 ? '#1d4ed8' :
                               trade.state === 2 ? '#92400e' :
                               trade.state === 3 ? '#166534' : '#dc2626'
                      }}>
                        {TRADE_STATE_NAMES[trade.state]}
                      </div>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '20px' }}>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>Amount</div>
                        <div style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b' }}>{trade.amount} USDT</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>Seller</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>
                          {trade.seller.slice(0, 6)}...{trade.seller.slice(-4)}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>Deadline</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: '#1e293b' }}>
                          {formatDate(trade.deadline)}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>FDC Verified</div>
                        <div style={{ fontSize: '16px', fontWeight: '500', color: trade.fdcVerified ? '#166534' : '#dc2626' }}>
                          {trade.fdcVerified ? 'Yes' : 'No'}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '12px' }}>
                      {trade.state === 0 && (
                        <button
                          onClick={() => fundTrade(trade)}
                          disabled={isLoading}
                          style={{
                            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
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
                          <CreditCard style={{ height: '16px', width: '16px' }} />
                          Fund Trade
                        </button>
                      )}
                      
                      {(trade.state === 0 || trade.state === 1) && (
                        <button
                          onClick={() => cancelTrade(trade)}
                          disabled={isLoading}
                          style={{
                            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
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
                          <AlertTriangle style={{ height: '16px', width: '16px' }} />
                          Cancel Trade
                        </button>
                      )}

                      <button
                        onClick={() => window.open(`https://coston2-explorer.flare.network/address/${trade.seller}`, '_blank')}
                        style={{
                          background: 'transparent',
                          color: '#64748b',
                          fontWeight: '600',
                          padding: '12px 24px',
                          borderRadius: '10px',
                          border: '2px solid #e2e8f0',
                          cursor: 'pointer',
                          fontSize: '16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <ExternalLink style={{ height: '16px', width: '16px' }} />
                        View Seller
                      </button>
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
              <DollarSign style={{ height: '80px', width: '80px', color: '#3b82f6', margin: '0 auto 30px' }} />
              
              <p style={{ fontSize: '18px', color: '#64748b', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
                Get test USDT tokens from the faucet to try out the trade escrow functionality. 
                Each faucet request gives you 1000 USDT tokens for testing.
              </p>
              
              <div style={{ marginBottom: '30px' }}>
                <div style={{ fontSize: '16px', color: '#64748b', marginBottom: '8px' }}>
                  Current USDT Balance
                </div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>
                  {usdtBalance} USDT
                </div>
              </div>

              <button
                onClick={requestUSDTFromFaucet}
                disabled={isLoading}
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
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