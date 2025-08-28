import { Link } from "react-router-dom";
import { Rocket, Users, FileText } from "lucide-react";

export default function Home() {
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
            <Link
              to="/journal"
              className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold shadow-[0_0_15px_#ff000055]"
            >
              Start Journaling
            </Link>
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

      {/* Features */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">
        <div className="bg-gray-900/50 backdrop-blur-lg p-6 rounded-lg border border-white/10 hover:border-red-500 transition">
          <Rocket className="text-red-400 w-8 h-8 mb-3" />
          <h3 className="text-xl font-bold mb-2">Quick Start</h3>
          <p className="text-gray-400 text-sm">
            Install wallet and connect to get started right away.
          </p>
        </div>
        <div className="bg-gray-900/50 backdrop-blur-lg p-6 rounded-lg border border-white/10 hover:border-red-500 transition">
          <FileText className="text-red-400 w-8 h-8 mb-3" />
          <h3 className="text-xl font-bold mb-2">Build</h3>
          <p className="text-gray-400 text-sm">
            Create new journal entries directly on-chain.
          </p>
        </div>
        <div className="bg-gray-900/50 backdrop-blur-lg p-6 rounded-lg border border-white/10 hover:border-red-500 transition">
          <Users className="text-red-400 w-8 h-8 mb-3" />
          <h3 className="text-xl font-bold mb-2">Participate</h3>
          <p className="text-gray-400 text-sm">
            Explore community journals and collaborate transparently.
          </p>
        </div>
      </section>
    </>
  );
}
