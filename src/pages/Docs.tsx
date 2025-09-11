import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type Journal = {
  id: number;
  reference_no: string;
  tx_hash: string;
  created_at: string;
  total_debit: number;
  total_credit: number;
};

export default function Docs() {
  const { address } = useAccount();
  const [userId, setUserId] = useState<number | null>(null);
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 🔎 Filter tanggal
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // 🔑 Step 1: pastikan user ke backend
  useEffect(() => {
    const saveUser = async () => {
      if (!address) return;
      try {
        const res = await fetch("http://localhost:5000/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallet_address: address.toLowerCase() }),
        });
        const data = await res.json();
        if (data?.user?.id) {
          setUserId(data.user.id);
        } else {
          setError("⚠️ Failed to fetch user from backend.");
        }
      } catch (err) {
        setError("⚠️ Could not connect to backend.");
      }
    };
    saveUser();
  }, [address]);

  // 🔑 Step 2: fetch journals hanya kalau sudah ada userId
  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    fetch(`http://localhost:5000/api/journal_block/${userId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch journals");
        return res.json();
      })
      .then((json) => {
        const mapped = json.map((j: any) => ({
          id: j.id,
          reference_no: j.reference_no,
          tx_hash: j.tx_hash,
          created_at: j.created_at,
          total_debit: j.details.reduce(
            (sum: number, d: any) => sum + Number(d.debit),
            0
          ),
          total_credit: j.details.reduce(
            (sum: number, d: any) => sum + Number(d.credit),
            0
          ),
        }));
        setJournals(mapped);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [userId]);

  if (!address) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        ⚠️ Please connect your wallet first
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        ⏳ Loading your journals...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-400">
        ❌ {error}
      </div>
    );
  }

  // ✅ Filter journals
  const filteredJournals = journals.filter((j) => {
    const created = new Date(j.created_at);
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start && created < start) return false;
    if (end) {
      const endPlusOne = new Date(end);
      endPlusOne.setDate(endPlusOne.getDate() + 1);
      if (created >= endPlusOne) return false;
    }
    return true;
  });

  // ✅ Hitung grand total
  const grandTotalDebit = filteredJournals.reduce(
    (sum, j) => sum + j.total_debit,
    0
  );
  const grandTotalCredit = filteredJournals.reduce(
    (sum, j) => sum + j.total_credit,
    0
  );

  // 🖨️ Export PDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Journal Report", 14, 15);

    autoTable(doc, {
      startY: 25,
      head: [["#", "Reference No", "Tx Hash", "Created At", "Debit", "Credit"]],
      body: filteredJournals.map((j, idx) => [
        idx + 1,
        j.reference_no || "-",
        j.tx_hash || "-",
        new Date(j.created_at).toLocaleString(),
        j.total_debit.toLocaleString(),
        j.total_credit.toLocaleString(),
      ]),
      foot: [
        [
          { content: "Grand Total", colSpan: 4, styles: { halign: "right" } },
          { content: grandTotalDebit.toLocaleString(), styles: { halign: "right" } },
          { content: grandTotalCredit.toLocaleString(), styles: { halign: "right" } },
        ],
      ],
    });

    doc.save("journal-report.pdf");
  };

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 text-gray-300">
      <div className="max-w-5xl w-full space-y-6">
        <h1 className="text-2xl md:text-3xl font-bold text-center text-green-400">
          Journal Documentation
        </h1>

        {/* 🔎 Filter + Download */}
        <div className="flex flex-wrap gap-4 items-end justify-center">
          <div>
            <label className="block text-xs mb-1 text-gray-400">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-gray-800 text-gray-200 rounded-md px-3 py-2 text-sm border border-gray-700 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>
          <div>
            <label className="block text-xs mb-1 text-gray-400">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-gray-800 text-gray-200 rounded-md px-3 py-2 text-sm border border-gray-700 focus:outline-none focus:ring-1 focus:ring-green-500"
            />
          </div>
          <button
            onClick={exportPDF}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md shadow text-sm"
          >
            Download PDF
          </button>
        </div>

        {filteredJournals.length === 0 ? (
          <p className="text-center text-gray-500 italic py-6">
            No journal entries found for this date range
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-700">
            <table className="w-full text-sm">
              <thead className="bg-gray-800 text-gray-300 text-xs uppercase">
                <tr>
                  <th className="px-3 py-2 text-center">#</th>
                  <th className="px-3 py-2">Reference No</th>
                  <th className="px-3 py-2">Tx Hash</th>
                  <th className="px-3 py-2">Created At</th>
                  <th className="px-3 py-2 text-right">Debit</th>
                  <th className="px-3 py-2 text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {filteredJournals.map((j, idx) => (
                  <tr
                    key={j.id}
                    className="border-t border-gray-700 hover:bg-gray-800/60"
                  >
                    <td className="px-3 py-2 text-center">{idx + 1}</td>
                    <td className="px-3 py-2">{j.reference_no || "-"}</td>
                    <td className="px-3 py-2 truncate max-w-[150px] font-mono text-xs">
                      {j.tx_hash || "-"}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      {new Date(j.created_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {j.total_debit.toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {j.total_credit.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-gray-800 font-semibold text-green-400">
                  <td colSpan={4} className="px-3 py-2 text-right">
                    Grand Total
                  </td>
                  <td className="px-3 py-2 text-right">
                    {grandTotalDebit.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right">
                    {grandTotalCredit.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
