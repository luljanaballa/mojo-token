require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { PRIVATE_KEY, SEPOLIA_RPC_URL, ETHERSCAN_API_KEY } = process.env;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.24",
    settings: { optimizer: { enabled: true, runs: 200 }, evmVersion: "cancun" },
  },
  networks: {
    sepolia: {
      // RPC publik falas; mund ta zevendesosh me nje URL tenden (Alchemy, Infura...)
      url: SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      chainId: 11155111,
    },
  },
  // Verifikimi i kodit: Sourcify punon pa celes; Etherscan kerkon ETHERSCAN_API_KEY
  sourcify: { enabled: true },
  etherscan: { apiKey: ETHERSCAN_API_KEY || "" },
};
