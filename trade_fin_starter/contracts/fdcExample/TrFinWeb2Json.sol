// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {ContractRegistry} from "@flarenetwork/flare-periphery-contracts/coston2/ContractRegistry.sol";
import {IWeb2Json} from "@flarenetwork/flare-periphery-contracts/coston2/IWeb2Json.sol";

struct LegalEntity {
    string lei;
    string name;
    string jurisdiction;
    string status;
}

struct EntityDataTransportObject {
    string lei;
    string name;
    string jurisdiction;
    string status;
}

interface ITrFinEntityRegistry {
    function addEntity(IWeb2Json.Proof calldata data) external;
    function getAllEntities()
        external
        view
        returns (LegalEntity[] memory);
}

contract TrFinEntityRegistry {
    mapping(string => LegalEntity) public entities;
    string[] public entityLeis;

    function addEntity(IWeb2Json.Proof calldata data) public {
        require(isWeb2JsonProofValid(data), "Invalid proof");

        EntityDataTransportObject memory dto = abi.decode(
            data.data.responseBody.abiEncodedData,
            (EntityDataTransportObject)
        );

        require(bytes(entities[dto.lei].lei).length == 0, "Entity already exists");

        LegalEntity memory entity = LegalEntity({
            lei: dto.lei,
            name: dto.name,
            jurisdiction: dto.jurisdiction,
            status: dto.status
        });

        entities[dto.lei] = entity;
        entityLeis.push(dto.lei);
    }

    function getAllEntities()
        public
        view
        returns (LegalEntity[] memory)
    {
        LegalEntity[] memory result = new LegalEntity[](
            entityLeis.length
        );
        for (uint256 i = 0; i < entityLeis.length; i++) {
            result[i] = entities[entityLeis[i]];
        }
        return result;
    }

    function getEntityByLei(string memory lei)
        public
        view
        returns (LegalEntity memory)
    {
        require(bytes(entities[lei].lei).length > 0, "Entity not found");
        return entities[lei];
    }

    function entityExists(string memory lei)
        public
        view
        returns (bool)
    {
        return bytes(entities[lei].lei).length > 0;
    }

    function getEntityCount()
        public
        view
        returns (uint256)
    {
        return entityLeis.length;
    }

    function abiSignatureHack(EntityDataTransportObject calldata dto) public pure {}

    function isWeb2JsonProofValid(
        IWeb2Json.Proof calldata _proof
    ) private view returns (bool) {
        // Inline the check for now until we have an official contract deployed
        return ContractRegistry.getFdcVerification().verifyWeb2Json(_proof);
    }
}
