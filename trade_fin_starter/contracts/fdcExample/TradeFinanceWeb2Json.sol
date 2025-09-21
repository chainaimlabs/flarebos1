// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {ContractRegistry} from "@flarenetwork/flare-periphery-contracts/coston2/ContractRegistry.sol";
import {IWeb2Json} from "@flarenetwork/flare-periphery-contracts/coston2/IWeb2Json.sol";

struct LEIRecord {
    string lei;
    string name;
    string status;
    string nextRenewalDate;
    bool isCompliant;
    uint256 timestamp;
}

struct LEIDataTransportObject {
    string lei;
    string name;
    string status;
    string nextRenewalDate;
}

interface ITradeFinanceWeb2Json {
    function addLEIRecord(IWeb2Json.Proof calldata data) external;
    function getAllLEIRecords() external view returns (LEIRecord[] memory);
    function getLEIRecord(string calldata lei) external view returns (LEIRecord memory);
    function isEntityCompliant(string calldata lei) external view returns (bool);
}

contract TradeFinanceWeb2Json {
    mapping(string => LEIRecord) public leiRecords;
    string[] public leiList;
    
    event LEIRecordAdded(
        string indexed lei, 
        string name, 
        string status, 
        bool isCompliant,
        uint256 timestamp
    );
    
    function addLEIRecord(IWeb2Json.Proof calldata data) public {
        require(isWeb2JsonProofValid(data), "Invalid proof");

        LEIDataTransportObject memory dto = abi.decode(
            data.data.responseBody.abiEncodedData,
            (LEIDataTransportObject)
        );

        // Check if LEI already exists
        require(bytes(leiRecords[dto.lei].lei).length == 0, "LEI record already exists");

        // Determine compliance based on status
        bool isCompliant = keccak256(abi.encodePacked(dto.status)) == keccak256(abi.encodePacked("ACTIVE"));

        LEIRecord memory record = LEIRecord({
            lei: dto.lei,
            name: dto.name,
            status: dto.status,
            nextRenewalDate: dto.nextRenewalDate,
            isCompliant: isCompliant,
            timestamp: block.timestamp
        });

        leiRecords[dto.lei] = record;
        leiList.push(dto.lei);
        
        emit LEIRecordAdded(dto.lei, dto.name, dto.status, isCompliant, block.timestamp);
    }

    function getAllLEIRecords() public view returns (LEIRecord[] memory) {
        LEIRecord[] memory result = new LEIRecord[](leiList.length);
        for (uint256 i = 0; i < leiList.length; i++) {
            result[i] = leiRecords[leiList[i]];
        }
        return result;
    }
    
    function getLEIRecord(string calldata lei) public view returns (LEIRecord memory) {
        require(bytes(leiRecords[lei].lei).length > 0, "LEI record not found");
        return leiRecords[lei];
    }
    
    function isEntityCompliant(string calldata lei) public view returns (bool) {
        require(bytes(leiRecords[lei].lei).length > 0, "LEI record not found");
        return leiRecords[lei].isCompliant;
    }
    
    function getTotalRecords() public view returns (uint256) {
        return leiList.length;
    }

    // ABI signature helper function - required for proper encoding
    function abiSignatureHack(LEIDataTransportObject calldata dto) public pure {}

    function isWeb2JsonProofValid(
        IWeb2Json.Proof calldata _proof
    ) private view returns (bool) {
        return ContractRegistry.getFdcVerification().verifyWeb2Json(_proof);
    }
}