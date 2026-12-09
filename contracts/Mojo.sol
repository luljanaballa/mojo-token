// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title Mojo (MOJO) - token ERC-20 per rrjetin e provave Sepolia
/// @notice Projekt mesimor. Ne testnet nuk ka vlere monetare.
contract Mojo is ERC20, ERC20Burnable, Ownable {
    /// Furnizimi maksimal: 21 milion MOJO (si Bitcoin)
    uint256 public constant MAX_SUPPLY = 21_000_000 * 10 ** 18;

    /// Ne fillim krijohen 1 milion MOJO dhe i jepen pronarit
    constructor(address initialOwner) ERC20("Mojo", "MOJO") Ownable(initialOwner) {
        _mint(initialOwner, 1_000_000 * 10 ** decimals());
    }

    /// Vetem pronari mund te krijoje monedha te reja, pa kaluar furnizimin maksimal
    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= MAX_SUPPLY, "Mojo: kalon furnizimin maksimal");
        _mint(to, amount);
    }
}
