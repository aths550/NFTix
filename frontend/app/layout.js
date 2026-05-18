import "./globals.css";
import { Web3Provider } from "../context/Web3Context";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata = {
  title: "NFTix - Decentralized NFT Event Ticketing Platform",
  description: "Secure, tamper-proof, and scale-resistant digital ticket assets on Ethereum Sepolia Testnet",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        <Web3Provider>
          <AuthProvider>
            <Navbar />
            <main className="flex-grow">{children}</main>
            <Footer />
          </AuthProvider>
        </Web3Provider>
      </body>
    </html>
  );
}
