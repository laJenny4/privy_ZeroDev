import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { PrivyProvider } from "@privy-io/react-auth";
import {polygonAmoy, baseSepolia} from "viem/chains";
import { ToastContainer } from "react-toastify";
import {PRIVY_ID} from "@/lib/constants";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <PrivyProvider
        appId={PRIVY_ID}
        config={{
          supportedChains: [baseSepolia, polygonAmoy],
        /*  embeddedWallets: {
            createOnLogin: "users-without-wallets",
            noPromptOnSignature: true,
          },*/
            embeddedWallets: { showWalletUIs: false, createOnLogin: 'all-users' },
            loginMethods: ["email", "google", "twitter", "discord", "apple"],
        }}
      >
        <ToastContainer />

        <Component {...pageProps} />
      </PrivyProvider>
    </>
  );
}
