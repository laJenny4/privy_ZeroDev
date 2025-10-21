import React, { useState, useMemo } from "react";
import { usePrivy, useSignAuthorization, useWallets } from "@privy-io/react-auth";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { createWalletClient, custom, Hex, http, createPublicClient } from "viem";
import { baseSepolia } from "viem/chains";
import { createKernelAccount, createKernelAccountClient, createZeroDevPaymasterClient } from "@zerodev/sdk";
import { contractABI } from "@/contract/contractABI";
import {EXPLORER_URL,
        CONTRACT_ADDRESS,
        baseSepoliaPaymasterRpc,
        kernelAddresses,
        kernelVersion,
        entryPoint,
        baseSepoliaBundlerRpc} from "@/lib/constants";


export default function Home() {
  const [count, setCount] = useState<string | null>(null);
  const [txnHash, setTxnHash] = useState<string | null>(null);
  const [smartAccountAddress, setSmartAccountAddress] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { login, logout, authenticated, ready } = usePrivy();
  const { wallets } = useWallets();
  const { signAuthorization } = useSignAuthorization();

  // Privy busca la wallet embebida del user recien autenticado
  const privyEmbeddedWallet = useMemo(() => {
    return wallets.find((wallet) => wallet.walletClientType === "privy");
  }, [wallets]);

 const getCount = async () => {
    try {
      const toastId = toast("Getting Count...", { autoClose: false });

      const publicClient = createPublicClient({
        chain: baseSepolia,
        transport: http(),
      });

      const countValue = await publicClient.readContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: contractABI,
        functionName: "getCount",
      });
      if (countValue) {
          setCount(countValue.toString());

      }

      toast.update(toastId, {
        render: "Count obtained!",
        type: "success",
        autoClose: 3000,
      });
    } catch (error: any) {
      console.error("Get count error:", error);
      toast.error(`Failed: ${error.message}`, { autoClose: 5000 });
    }
  };

  // incrementando con EIP-7702
  const incrementCount = async () => {
    if (!privyEmbeddedWallet) {
      toast.error("Please sign in first");
      return;
    }

    try {
        setIsLoading(true);
      //crear Wallet Client con la cuenta de Privy viem firmar transacciones, mover fondos, gasless
      const privyAccount = createWalletClient({
        account: privyEmbeddedWallet.address as Hex,
        chain: baseSepolia,
        transport: custom(await privyEmbeddedWallet.getEthereumProvider()),
      });

      //solo lectura, consulta blockchain
      const publicClientBase = createPublicClient({
            chain: baseSepolia,
            transport: http()
      });
      //authorization es una firma del usuario que permite a la EOA convertirse en una smart account EIP-7702
      const authorization = await signAuthorization({
        contractAddress: kernelAddresses.accountImplementationAddress,
        chainId: baseSepolia.id,
      });
      //crea la smart account para el usuario usando su EOA de Privy como base con el sdk de ZeroDev
     const kernelAccount = await createKernelAccount(publicClientBase, {
        eip7702Account: privyAccount,
        entryPoint,
        kernelVersion,
        eip7702Auth: authorization,
      });

     setSmartAccountAddress(kernelAccount.address);

    //crea un cliente que sabe cómo interactuar con el ZeroDev Paymaster en la blockchain
     const sepoliaPaymasterClient = createZeroDevPaymasterClient({
            chain: baseSepolia,
            transport: http(baseSepoliaPaymasterRpc),
     });

     //crear Kernel Account Client un puente que usa mi smart acount, lo junto con el paymaster, el bundler y
        // puede enviar transacciones, consultar la blockhain, etc
        const kernelAccountClient = createKernelAccountClient({
        account: kernelAccount,
        chain: baseSepolia,
        bundlerTransport: http(baseSepoliaBundlerRpc),
          paymaster: sepoliaPaymasterClient,
          client: publicClientBase
        });

        const userOpHash = await kernelAccountClient.sendUserOperation({
            //esto codifica una llamada a un contrato en este caso el Counter
            callData: await kernelAccountClient.account.encodeCalls([
                {
                    to: CONTRACT_ADDRESS,
                    value: BigInt(0),
                    data: "0xd09de08a"
                }
            ])
        });
        const {receipt} = await kernelAccountClient.waitForUserOperationReceipt({
            hash: userOpHash
        });

        setTxnHash(receipt.transactionHash);
    } catch (error: any) {
      console.error("Error:", error);
      toast.error(`Failed: ${error.message}`, { autoClose: 10000 });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (privyEmbeddedWallet) {
         privyEmbeddedWallet.disconnect();
      }
      setCount(null);
      setTxnHash(null);
      setSmartAccountAddress(null);
      await logout();
      toast.success("Logged out", { autoClose: 3000 });
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Logout failed", { autoClose: 5000 });
    }
  };

  if (!ready) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center">
          <div className="text-2xl">Loading...</div>
        </main>
    );
  }

  return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-24">
        <div className="text-[4rem] font-bold text-orange-400">
            EIP-4337 + ZeroDev
        </div>

        {!authenticated ? (
            <div className="flex flex-col items-center gap-4">
              <p className="text-gray-400 text-center max-w-md">
                Sign in to upgrade your EOA to a smart account with EIP-4337
              </p>
              <button
                  className="w-[10rem] h-[3rem] bg-orange-300 text-black font-bold rounded-lg hover:bg-orange-400"
                  onClick={login}
              >
                Sign In
              </button>
            </div>
        ) : (
            <>
              <span className="text-white">Network: Base Sepolia</span>

              {privyEmbeddedWallet && (
                  <div className="text-sm text-gray-400 text-center">
                    <div>EOA: {privyEmbeddedWallet.address.slice(0, 6)}...{privyEmbeddedWallet.address.slice(-4)}</div>
                    {smartAccountAddress && (
                        <div>Smart Account: {smartAccountAddress.slice(0, 6)}...{smartAccountAddress.slice(-4)}</div>
                    )}
                  </div>
              )}

              <div className="bg-blue-600 p-4 rounded-lg text-center border border-solid border-blue-400 text-sm max-w-md">
                ⚡ <strong>EIP-4337</strong> - Your EOA is now a smart account!
                <br />
                Enjoy gasless transactions powered by ZeroDev.
              </div>

              <div className="flex flex-row gap-8">
                <div className="flex flex-col items-center gap-4">
                  <button
                      className="w-[10rem] h-[3rem] bg-orange-300 text-black font-bold rounded-lg hover:bg-orange-400"
                      onClick={getCount}
                  >
                    Get Count
                  </button>
                  {count && <span className="text-white text-xl">{count}</span>}
                </div>

                <div className="flex flex-col items-center gap-4">
                  <button
                      className="w-[10rem] h-[3rem] bg-orange-300 text-black font-bold rounded-lg hover:bg-orange-400 disabled:opacity-50"
                      onClick={incrementCount}
                      disabled={isLoading}
                  >
                    {isLoading ? "Processing..." : "Increment (Gasless)"}
                  </button>
                  {txnHash && (
                      <a
                          target="_blank"
                          href={`${EXPLORER_URL}${txnHash}`}
                          rel="noreferrer"
                          className="text-orange-400 underline hover:text-orange-300"
                      >
                        View Tx
                      </a>
                  )}
                </div>
              </div>

              <button
                  className="w-[10rem] h-[3rem] bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 mt-8"
                  onClick={handleLogout}
              >
                Logout
              </button>
            </>
        )}
      </main>
  );
}