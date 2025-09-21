// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MockUSDT is ERC20, Ownable {
    uint256 public constant DECIMALS = 6; // USDT uses 6 decimals
    
    constructor() ERC20("Mock USDT", "USDT") Ownable(msg.sender) {
        // Mint initial supply to deployer for testing
        _mint(msg.sender, 1000000 * 10**DECIMALS); // 1M USDT
    }
    
    function decimals() public pure override returns (uint8) {
        return 6;
    }
    
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    function faucet() external {
        // Allow anyone to get 1000 USDT for testing
        require(balanceOf(msg.sender) < 10000 * 10**DECIMALS, "Already have enough tokens");
        _mint(msg.sender, 1000 * 10**DECIMALS);
    }
}