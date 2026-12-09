const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Mojo", function () {
  let mojo, owner, ana, beni;
  const ONE_MILLION = ethers.parseUnits("1000000", 18);

  beforeEach(async () => {
    [owner, ana, beni] = await ethers.getSigners();
    mojo = await ethers.deployContract("Mojo", [owner.address]);
  });

  it("ka emrin Mojo dhe simbolin MOJO", async () => {
    expect(await mojo.name()).to.equal("Mojo");
    expect(await mojo.symbol()).to.equal("MOJO");
    expect(await mojo.decimals()).to.equal(18);
  });

  it("i jep pronarit 1 milion MOJO ne fillim", async () => {
    expect(await mojo.totalSupply()).to.equal(ONE_MILLION);
    expect(await mojo.balanceOf(owner.address)).to.equal(ONE_MILLION);
  });

  it("dergon monedha nga nje adrese te tjetra", async () => {
    await mojo.transfer(ana.address, ethers.parseUnits("120", 18));
    await mojo.connect(ana).transfer(beni.address, ethers.parseUnits("20", 18));
    expect(await mojo.balanceOf(ana.address)).to.equal(ethers.parseUnits("100", 18));
    expect(await mojo.balanceOf(beni.address)).to.equal(ethers.parseUnits("20", 18));
  });

  it("nuk lejon te dergosh me shume se ke", async () => {
    await expect(mojo.connect(ana).transfer(beni.address, 1n))
      .to.be.revertedWithCustomError(mojo, "ERC20InsufficientBalance");
  });

  it("vetem pronari mund te krijoje monedha te reja", async () => {
    await mojo.mint(ana.address, ethers.parseUnits("50", 18));
    expect(await mojo.balanceOf(ana.address)).to.equal(ethers.parseUnits("50", 18));
    await expect(mojo.connect(ana).mint(ana.address, 1n))
      .to.be.revertedWithCustomError(mojo, "OwnableUnauthorizedAccount");
  });

  it("nuk kalon furnizimin maksimal prej 21 milion", async () => {
    const left = (await mojo.MAX_SUPPLY()) - (await mojo.totalSupply());
    await mojo.mint(ana.address, left);
    await expect(mojo.mint(ana.address, 1n)).to.be.revertedWith("Mojo: kalon furnizimin maksimal");
  });

  it("lejon djegien e monedhave", async () => {
    await mojo.burn(ethers.parseUnits("1000", 18));
    expect(await mojo.totalSupply()).to.equal(ethers.parseUnits("999000", 18));
  });
});
