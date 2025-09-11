import { useState, useEffect } from "react";
import { useWriteContract, useWaitForTransactionReceipt, useAccount } from "wagmi";
import contractAbi from "../abi/JournalAccounting.json";

const contractAddress = "0x8B2922C3ddf2711112679a4eB55368057271c12b";

export default function Journal() {
  const [referenceNo, setReferenceNo] = useState("");
  const [attachment, setAttachment] = useState("");
  const [accounts, setAccounts] = useState([{ no: "", name: "", debit: 0, credit: 0 }]);
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [userId, setUserId] = useState<number | null>(null);

  const { writeContractAsync, isPending } = useWriteContract();
  const { address } = useAccount();

  // ✅ Wait for receipt setelah txHash ada
  const { data: receipt, isLoading: isWaitingReceipt } = useWaitForTransactionReceipt({
    hash: txHash as `0x${string}` | undefined,
  });

  // 🔑 Pastikan user tersimpan di backend begitu wallet connect
  // 🔑 Pastikan user tersimpan di backend begitu wallet connect
  useEffect(() => {
    const saveUser = async () => {
      if (!address) return;
      try {
        const res = await fetch("http://localhost:5000/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallet_address: address.toLowerCase() }), // ⬅️ paksa lowercase
        });
        const data = await res.json();
        if (data?.user?.id) {
          setUserId(data.user.id);
          console.log("✅ User saved, ID:", data.user.id);
        } else {
          console.error("❌ API response invalid:", data);
          setError("⚠️ Failed to fetch user from backend.");
        }
      } catch (err) {
        console.error("❌ Save user error:", err);
        setError("⚠️ Could not connect to backend.");
      }
    };
    saveUser();
  }, [address]);


  const handleChange = (index: number, field: string, value: string | number) => {
    const newAccounts = [...accounts];
    newAccounts[index] = { ...newAccounts[index], [field]: value };
    setAccounts(newAccounts);
  };

  const handleAddRow = () => {
    setAccounts([...accounts, { no: "", name: "", debit: 0, credit: 0 }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const totalDebit = accounts.reduce((sum, a) => sum + Number(a.debit || 0), 0);
    const totalCredit = accounts.reduce((sum, a) => sum + Number(a.credit || 0), 0);

    if (totalDebit !== totalCredit) {
      setError(`⚠️ Debit (${totalDebit}) must equal Credit (${totalCredit})`);
      return;
    }
    if (!userId) {
      setError("⚠️ User not recognized. Please connect wallet first.");
      return;
    }

    setError("");

    try {
      // 1️⃣ Kirim ke blockchain
      const hash = await writeContractAsync({
        address: contractAddress,
        abi: contractAbi,
        functionName: "postJournal",
        args: [
          referenceNo,
          attachment,
          accounts.map((a) => a.no),
          accounts.map((a) => a.name),
          accounts.map((a) => BigInt(a.debit || 0)),
          accounts.map((a) => BigInt(a.credit || 0)),
        ],
      });

      setTxHash(hash);

      // 2️⃣ Simpan ke backend (PostgreSQL via Prisma)
      await fetch("http://localhost:5000/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          reference_no: referenceNo,
          attachment,
          tx_hash: hash,
          accounts,
        }),
      });

      // 3️⃣ Reset form
      setReferenceNo("");
      setAttachment("");
      setAccounts([{ no: "", name: "", debit: 0, credit: 0 }]);

      alert("✅ Journal submitted! Waiting for confirmation...");
    } catch (err: any) {
      console.error(err);
      setError("❌ Error: " + (err.message || "Unknown error"));
    }
  };

  const totalDebit = accounts.reduce((sum, a) => sum + Number(a.debit || 0), 0);
  const totalCredit = accounts.reduce((sum, a) => sum + Number(a.credit || 0), 0);

  return (
    <div className="max-w-3xl mx-auto bg-gray-900/50 backdrop-blur-lg border border-white/10 rounded-lg p-6 mt-32">
      <h2 className="text-2xl font-bold mb-4">Post Journal Entry</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="p-3 bg-red-600/20 text-red-400 rounded">{error}</div>}

        <input
          className="w-full p-2 rounded bg-gray-800 border border-gray-700"
          placeholder="Reference No"
          value={referenceNo}
          onChange={(e) => setReferenceNo(e.target.value)}
          required
        />
        <input
          className="w-full p-2 rounded bg-gray-800 border border-gray-700"
          placeholder="Attachment (e.g., file hash)"
          value={attachment}
          onChange={(e) => setAttachment(e.target.value)}
        />

        {/* Accounts Rows */}
        <div className="space-y-2">
          {accounts.map((acc, i) => (
            <div key={i} className="grid grid-cols-4 gap-2">
              <input
                className="p-2 rounded bg-gray-800 border border-gray-700"
                placeholder="Account No"
                value={acc.no}
                onChange={(e) => handleChange(i, "no", e.target.value)}
                required
              />
              <input
                className="p-2 rounded bg-gray-800 border border-gray-700"
                placeholder="Account Name"
                value={acc.name}
                onChange={(e) => handleChange(i, "name", e.target.value)}
                required
              />
              <input
                type="number"
                className="p-2 rounded bg-gray-800 border border-gray-700"
                placeholder="Debit"
                value={acc.debit}
                onChange={(e) => handleChange(i, "debit", Number(e.target.value) || 0)}
              />
              <input
                type="number"
                className="p-2 rounded bg-gray-800 border border-gray-700"
                placeholder="Credit"
                value={acc.credit}
                onChange={(e) => handleChange(i, "credit", Number(e.target.value) || 0)}
              />
            </div>
          ))}
        </div>

        {/* Total Balance */}
        <div className="flex justify-between text-sm text-gray-300 border-t border-gray-700 pt-2">
          <span>Total Debit: {totalDebit}</span>
          <span>Total Credit: {totalCredit}</span>
        </div>

        {/* Add Row */}
        <button
          type="button"
          onClick={handleAddRow}
          className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded mt-2"
        >
          + Add Account
        </button>

        {/* Submit */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold mt-4"
        >
          {isPending ? "Posting..." : "Post Journal"}
        </button>
      </form>

      {/* Tx status */}
      {txHash && (
        <div className="mt-4 text-sm text-gray-300">
          <p>
            ⛓ Tx Hash:{" "}
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 underline"
            >
              {txHash.slice(0, 10)}...
            </a>
          </p>
          {isWaitingReceipt && <p>⏳ Waiting for confirmation...</p>}
          {receipt && <p className="text-green-400">✅ Confirmed in block {receipt.blockNumber}</p>}
        </div>
      )}
    </div>
  );
}
