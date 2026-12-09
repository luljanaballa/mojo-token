require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { PRIVATE_KEY, SEPOLIA_RPC_URL, BASE_SEPOLIA_RPC_URL, ARBITRUM_SEPOLIA_RPC_URL, ETHERSCAN_API_KEY } = process.env;
const accounts = PRIVATE_KEY ? [PRIVATE_KEY] : [];

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "cancun" },
  },
  // Te njejtat cfare dhe portofol ne te gjitha rrjetet e testimit.
  // RPC-te jane publike dhe falas; mund t'i zevendesosh me URL-te e tua (Alchemy, Infura...).
  networks: {
    sepolia: {
      url: SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
      accounts,
      chainId: 11155111,
    },
    baseSepolia: {
      url: BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org",
      accounts,
      chainId: 84532,
    },
    arbitrumSepolia: {
      url: ARBITRUM_SEPOLIA_RPC_URL || "https://sepolia-rollup.arbitrum.io/rpc",
      accounts,
      chainId: 421614,
    },
  },
  // Verifikimi i kodit. Nje celes i vetem Etherscan (API v2) vlen per te gjitha rrjetet:
  // Sepolia, Base Sepolia dhe Arbitrum Sepolia. Sourcify punon edhe pa celes.
  sourcify: { enabled: true },
  etherscan: { apiKey: ETHERSCAN_API_KEY || "" },
};
