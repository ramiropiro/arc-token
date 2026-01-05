import { ethers } from "ethers";
import { FACTORY_ADDRESS, FACTORY_ABI } from "./config";

export async function getFactory() {
  if (!window.ethereum) {
    throw new Error("Metamask no detectado");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();

  return new ethers.Contract(
    FACTORY_ADDRESS,
    FACTORY_ABI,
    signer
  );
}

export async function createToken(name, symbol, supply) {
  const factory = await getFactory();

  const tx = await factory.createToken(name, symbol, supply);
  const receipt = await tx.wait();

  for (const log of receipt.logs) {
    try {
      const parsed = factory.interface.parseLog(log);
      if (parsed.name === "TokenCreated") {
        return parsed.args.tokenAddress;
      }
    } catch {}
  }

  throw new Error("No se pudo obtener la dirección del token");
}
