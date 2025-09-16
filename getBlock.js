import { createPublicClient, http } from "viem";
import { sepolia } from "viem/chains";

const client = createPublicClient({
  chain: sepolia,
  transport: http("https://eth-sepolia.g.alchemy.com/v2/VdJPmns3gPizYwlmE40uj"),
});

const block = await client.getBlock({
  blockNumber: 123456n,
});

console.log(block);