import { KERNEL_V3_3 } from "@zerodev/sdk/constants";

import { KernelVersionToAddressesMap } from "@zerodev/sdk/constants";

import { getEntryPoint } from "@zerodev/sdk/constants";
import { baseSepolia } from "viem/chains";

export const PROJECT_ID ="1b51311b-6562-48d8-af00-3a53e2828427";
export const CONTRACT_ADDRESS = "0xE2a31176cC906702670D282692c15F120CDE7164";
export const PRIVY_ID = "cmdt9ls6r003pl70bj0eo5b44"
export const kernelVersion = KERNEL_V3_3;
export const kernelAddresses = KernelVersionToAddressesMap[kernelVersion];
export const baseSepoliaBundlerRpc = `https://rpc.zerodev.app/api/v3/${PROJECT_ID}/chain/84532`;
export const baseSepoliaPaymasterRpc = `https://rpc.zerodev.app/api/v3/${PROJECT_ID}/chain/84532?selfFunded=true`;
export const entryPoint = getEntryPoint("0.7");
export const EXPLORER_URL = `${baseSepolia.blockExplorers.default.url}/tx/`;


export const TURNKEY_ORG_ID = process.env.NEXT_PUBLIC_TURNKEY_ORGANIZATION_ID!;
//export const sepoliaBundlerRpc = `https://rpc.zerodev.app/api/v3/${PROJECT_ID}/chain/11155111`;
//export const sepoliaPaymasterRpc = `https://rpc.zerodev.app/api/v3/${PROJECT_ID}/chain/11155111`;
export const ZERODEV_TOKEN_ADDRESS = "0xB763277E5139fB8Ac694Fb9ef14489ec5092750c";
export const ZERODEV_DECIMALS = 6;
export const BASE_USDC_ADDRESS = "0x036CbD53842c5426634e7929541eC2318f3dCF7e";
export const SEPOLIA_USDC_ADDRESS = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";