const fs = require("fs");
const path = require("path");
const hre = require("hardhat");
const { EXPLORERS, FAUCETS } = require("./explorers");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  if (!deployer) {
    throw new Error("Nuk ka portofol. Ekzekuto me pare: npm run wallet");
  }
  const net = hre.network.name;
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`Rrjeti: ${net}`);
  console.log(`Portofoli: ${deployer.address}`);
  console.log(`ETH per tarifa: ${hre.ethers.formatEther(balance)}`);

  if (balance === 0n) {
    const faucet = FAUCETS[net] ? ` p.sh. ${FAUCETS[net]}` : "";
    throw new Error(`Portofoli s'ka ETH ne ${net}. Merr falas nga nje faucet${faucet} dhe provo prape.`);
  }

  const Mojo = await hre.ethers.getContractFactory("Mojo");
  const mojo = await Mojo.deploy(deployer.address);
  console.log("Duke pritur konfirmimin...");
  await mojo.waitForDeployment();
  const address = await mojo.getAddress();

  const supply = await mojo.totalSupply();
  console.log("");
  console.log(`Mojo (MOJO) u hodh ne: ${address}`);
  console.log(`Furnizimi fillestar: ${hre.ethers.formatUnits(supply, 18)} MOJO`);
  if (EXPLORERS[net]) {
    console.log(`Shihe ne explorer: ${EXPLORERS[net]}/token/${address}`);
    console.log(`Verifikoje kodin: npm run verify:${net === "sepolia" ? "sepolia" : net === "baseSepolia" ? "base" : "arbitrum"}`);
  }

  const dir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, `${net}.json`),
    JSON.stringify({ network: net, address, owner: deployer.address, deployedAt: new Date().toISOString() }, null, 2)
  );
}

main().catch((e) => {
  console.error(e.message || e);
  process.exitCode = 1;
});
