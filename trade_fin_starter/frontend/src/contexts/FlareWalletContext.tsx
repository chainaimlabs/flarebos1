'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { contractService } from '../contracts/ContractService';
import { enhancedContractService } from '../contracts/EnhancedContractService';
import { NETWORK_CONFIG } from '../contracts/config';

interface WalletState {
  isConnected: boolean;
  account: string;
  chainId: number;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
  balance: string;
  usdtBalance: string;
  networkName: string;
  connectionStatus: 'disconnected' | 'connecting' | 'connected' | 'wrong_network';
  isLoading: boolean;
}

interface WalletActions {
  connectWallet: () => Promise<void>;
  switchToFlareCoston2: () => Promise<void>;
  disconnect: () => void;
  refreshBalances: () => Promise<void>;
}

type FlareWalletContextType = WalletState & WalletActions;

const FlareWalletContext = createContext<FlareWalletContextType | undefined>(undefined);

export const useFlareWallet = () => {
  const context = useContext(FlareWalletContext);
  if (context === undefined) {
    throw new Error('useFlareWallet must be used within a FlareWalletProvider');
  }
  return context;
};

interface FlareWalletProviderProps {
  children: ReactNode;
}

export const FlareWalletProvider: React.FC<FlareWalletProviderProps> = ({ children }) => {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    account: '',
    chainId: 0,
    provider: null,
    signer: null,
    balance: '0',
    usdtBalance: '0',
    networkName: '',
    connectionStatus: 'disconnected',
    isLoading: false,
  });

  const connectWallet = async () => {
    setState(prev => ({ ...prev, isLoading: true, connectionStatus: 'connecting' }));
    
    try {
      if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask not installed');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      // Check if on Flare Coston2
      if (chainId !== NETWORK_CONFIG.chainId) {
        setState(prev => ({ 
          ...prev, 
          connectionStatus: 'wrong_network',
          isLoading: false 
        }));
        return;
      }

      // Initialize contract services
      await contractService.initialize(signer);
      await enhancedContractService.initialize(signer);

      // Get native token balance (C2FLR)
      const balanceWei = await provider.getBalance(accounts[0]);
      const balanceEth = ethers.formatEther(balanceWei);

      // Get USDT balance
      let usdtBalance = '0';
      try {
        usdtBalance = await contractService.getUSDTBalance(accounts[0]);
      } catch (error) {
        console.warn('Could not fetch USDT balance:', error);
        // This might happen if contracts aren't deployed yet
      }

      setState(prev => ({
        ...prev,
        provider,
        signer,
        account: accounts[0],
        chainId,
        isConnected: true,
        balance: parseFloat(balanceEth).toFixed(2),
        usdtBalance: parseFloat(usdtBalance).toFixed(2),
        networkName: NETWORK_CONFIG.chainName,
        connectionStatus: 'connected',
        isLoading: false,
      }));

    } catch (error) {
      console.error('Failed to connect wallet:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        connectionStatus: 'disconnected'
      }));
      throw error;
    }
  };

  const switchToFlareCoston2 = async () => {
    setState(prev => ({ ...prev, isLoading: true }));
    
    try {
      if (typeof window === 'undefined' || typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask not installed');
      }

      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: NETWORK_CONFIG.chainIdHex }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [NETWORK_CONFIG],
          });
        } catch (addError) {
          console.error('Failed to add Flare Coston2 network:', addError);
          throw addError;
        }
      } else {
        console.error('Failed to switch to Flare Coston2:', switchError);
        throw switchError;
      }
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const refreshBalances = async () => {
    if (!state.isConnected || !state.account) return;

    try {
      // Get native token balance
      const balanceWei = await state.provider!.getBalance(state.account);
      const balanceEth = ethers.formatEther(balanceWei);

      // Get USDT balance
      let usdtBalance = '0';
      try {
        usdtBalance = await contractService.getUSDTBalance(state.account);
      } catch (error) {
        console.warn('Could not fetch USDT balance:', error);
      }

      setState(prev => ({
        ...prev,
        balance: parseFloat(balanceEth).toFixed(2),
        usdtBalance: parseFloat(usdtBalance).toFixed(2),
      }));
    } catch (error) {
      console.error('Failed to refresh balances:', error);
    }
  };

  const disconnect = () => {
    contractService.removeAllListeners();
    setState({
      isConnected: false,
      account: '',
      chainId: 0,
      provider: null,
      signer: null,
      balance: '0',
      usdtBalance: '0',
      networkName: '',
      connectionStatus: 'disconnected',
      isLoading: false,
    });
  };

  // Listen for MetaMask events
  useEffect(() => {
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else if (accounts[0] !== state.account) {
        connectWallet();
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    if (typeof window !== 'undefined' && window.ethereum?.on) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum?.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, [state.account]);

  // Auto-refresh balances periodically
  useEffect(() => {
    if (state.isConnected) {
      const interval = setInterval(() => {
        refreshBalances();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [state.isConnected]);

  const contextValue: FlareWalletContextType = {
    ...state,
    connectWallet,
    switchToFlareCoston2,
    disconnect,
    refreshBalances,
  };

  return (
    <FlareWalletContext.Provider value={contextValue}>
      {children}
    </FlareWalletContext.Provider>
  );
};
