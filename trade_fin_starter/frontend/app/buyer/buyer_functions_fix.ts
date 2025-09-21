  const loadMarketplaceTrades = async () => {
    if (!isConnected || !account) {
      console.log('Wallet not connected, skipping marketplace load');
      return;
    }

    setIsLoadingMarketplace(true);
    try {
      console.log('Loading all trades from enhanced contract...');
      
      // Get all executed trades that are available for funding
      const availableTrades = await enhancedContractService.getAvailableTradesForFunding();
      console.log('Loaded trades:', availableTrades);
      setMarketplaceTrades(availableTrades);
      
      if (availableTrades.length === 0) {
        console.log('No trades found on blockchain');
      } else {
        console.log(`Successfully loaded ${availableTrades.length} trades`);
      }
    } catch (error) {
      console.error('Error loading marketplace trades:', error);
      showError('Failed to load marketplace trades from blockchain: ' + error.message);
    } finally {
      setIsLoadingMarketplace(false);
    }
  };

  const fundTrade = async (trade: EnhancedTrade) => {
    if (!isConnected) {
      showError('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    try {
      // Check USDT balance
      const currentUSDTBalance = parseFloat(usdtBalance);
      const requiredAmount = parseFloat(trade.amount);
      
      if (currentUSDTBalance < requiredAmount) {
        showError(`Insufficient USDT balance. You need ${requiredAmount} USDT but only have ${currentUSDTBalance} USDT`);
        setIsLoading(false);
        return;
      }

      // Check and handle approval
      const currentAllowance = await enhancedContractService.getUSDTAllowance(account!, CONTRACTS.TRADE_ESCROW);
      
      if (parseFloat(currentAllowance) < requiredAmount) {
        showSuccess('Approving USDT spend...');
        const approveTx = await enhancedContractService.approveUSDT(trade.amount);
        await approveTx.wait();
        showSuccess('USDT approved. Now funding trade...');
      }

      // Fund the trade
      const tx = await enhancedContractService.fundTrade(trade.id);
      showSuccess('Trade funding transaction submitted. Waiting for confirmation...');
      
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess('Trade funded successfully!');
        await loadTrades(); // Refresh trades
        await refreshBalances(); // Refresh balances
      } else {
        showError('Transaction failed');
      }
    } catch (error: any) {
      console.error('Error funding trade:', error);
      if (error.reason) {
        showError(`Transaction failed: ${error.reason}`);
      } else if (error.message) {
        showError(`Error: ${error.message}`);
      } else {
        showError('Failed to fund trade. Please try again.');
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
      // Use the enhanced contract service USDT faucet
      const tx = await enhancedContractService.usdtContract!.faucet();
      showSuccess('USDT faucet request submitted. Waiting for confirmation...');
      
      const receipt = await tx.wait();
      
      if (receipt.status === 1) {
        showSuccess('USDT received from faucet!');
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
