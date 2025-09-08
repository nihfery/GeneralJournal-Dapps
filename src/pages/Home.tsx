import { useNavigate } from "react-router-dom";
import { useAccount } from "wagmi";
import { useModal } from "connectkit";
import { Rocket, Users, FileText, ShieldCheck, Cpu, Globe } from "lucide-react";

export default function Home() {
  const { isConnected } = useAccount();
  const { setOpen } = useModal();
  const navigate = useNavigate();

  const handleProtectedNav = (path: string) => {
    if (isConnected) {
      navigate(path);
    } else {
      setOpen(true); // buka modal connect wallet
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="relative flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto px-6 pt-32 pb-20 gap-10">
        <div className="flex-1">
          <h1 className="text-5xl md:text-6xl font-extrabold mb-6 leading-tight">
            The Future of Journaling <br />
            on <span className="text-red-500">Web3</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-xl mb-8">
            Manage and validate your journal entries on-chain securely. 
            Decentralized. Immutable. Transparent.
          </p>
          <div className="flex gap-4">
            {/* 🔽 Ganti Link jadi button */}
            <button
              onClick={() => handleProtectedNav("/journal")}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold shadow-[0_0_15px_#ff000055]"
            >
              Start Journaling
            </button>

            <button className="px-6 py-3 bg-gray-800/60 hover:bg-gray-700 rounded-lg font-semibold border border-gray-700">
              Learn More
            </button>
          </div>
        </div>
        <div className="flex-1 flex justify-center">
          <img
            src="https://cryptologos.cc/logos/ethereum-eth-logo.png"
            alt="Hero Illustration"
            className="w-80 h-80 object-contain drop-shadow-[0_0_20px_#ff0000]"
          />
        </div>
      </section>

<section className="bg-gradient-to-r from-red-900/20 to-transparent py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold mb-8">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-lg border border-white/10 bg-gray-900/40">
              <ShieldCheck className="w-10 h-10 text-red-400 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">1. Connect Wallet</h3>
              <p className="text-gray-400 text-sm">Secure login with your Web3 wallet.</p>
            </div>
            <div className="p-6 rounded-lg border border-white/10 bg-gray-900/40">
              <Cpu className="w-10 h-10 text-red-400 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">2. Post Journal</h3>
              <p className="text-gray-400 text-sm">Submit debit & credit entries directly on-chain.</p>
            </div>
            <div className="p-6 rounded-lg border border-white/10 bg-gray-900/40">
              <Globe className="w-10 h-10 text-red-400 mx-auto mb-4" />
              <h3 className="font-semibold mb-2">3. Verify Anytime</h3>
              <p className="text-gray-400 text-sm">Immutable records accessible globally.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Why Web3 */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-bold mb-6">Why JournX on Web3?</h2>
        <p className="text-gray-400 max-w-2xl mx-auto mb-12">
          Unlike traditional systems, JournX leverages blockchain to ensure your accounting records 
          are tamper-proof, transparent, and verifiable by anyone — removing the need for centralized trust.
        </p>

        {/* 🔽 Ganti Link jadi button juga */}
        <button
          onClick={() => handleProtectedNav("/journal")}
          className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold shadow-[0_0_20px_#ff000066]"
        >
          Try JournX Now
        </button>
      </section>
    </>
  );
}
