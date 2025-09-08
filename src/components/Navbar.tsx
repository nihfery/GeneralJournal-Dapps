import { Link, useNavigate } from "react-router-dom";
import { ConnectKitButton, useModal } from "connectkit";
import { useAccount } from "wagmi";
import LogoJournX from "../assets/LogoJournX.svg"; // ✅ import svg

export default function Navbar() {
  const { isConnected } = useAccount();
  const { setOpen } = useModal(); 
  const navigate = useNavigate();

  const handleProtectedNav = (path: string) => {
    if (isConnected) {
      navigate(path);
    } else {
      setOpen(true);
    }
  };

  return (
    <header
      className="fixed top-4 left-1/2 transform -translate-x-1/2 
                 w-[90%] max-w-6xl bg-black/40 backdrop-blur-xl 
                 border border-white/10 shadow-lg rounded-2xl z-50
                 h-16"
    >
      <div className="px-6 h-full flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img
            src={LogoJournX}
            alt="JournalX Logo"
            className="h-12 w-15"
 // ukuran logo svg
          />
        </Link>

        {/* Menu */}
        <nav className="hidden md:flex items-center gap-8 text-gray-200 text-sm font-medium">
          <Link to="/" className="hover:text-red-400 transition">
            Home
          </Link>
          <button
            onClick={() => handleProtectedNav("/journal")}
            className="hover:text-red-400 transition"
          >
            Journal
          </button>
          <button
            onClick={() => handleProtectedNav("/docs")}
            className="hover:text-red-400 transition"
          >
            Docs
          </button>
        </nav>

        {/* Connect Wallet */}
        <div>
          <ConnectKitButton />
        </div>
      </div>
    </header>
  );
}
