import { useEffect, useState } from "react";

type JournalDetail = {
  id: number;
  account_no: string;
  account_name: string;
  debit: number;
  credit: number;
};

type JournalBlock = {
  id: number;
  reference_no: string;
  attachment: string;
  tx_hash: string;
  created_at: string;
  details: JournalDetail[];
};

export default function Docs() {
  const [journals, setJournals] = useState<JournalBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/journal_block");
        if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
        const data = await res.json();
        setJournals(data);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Unexpected error";
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center px-6 py-12 text-gray-300">
      <div className="max-w-6xl w-full">
        <h1 className="text-4xl font-extrabold mb-6 text-center">Document Journal</h1>

        {loading && <p className="text-gray-400 text-center">Loading...</p>}
        {error && <p className="text-red-400 text-center">{error}</p>}

        {!loading && !error && journals.length === 0 && (
          <p className="text-gray-400 text-center">No journal entries found.</p>
        )}

        {!loading && !error && journals.length > 0 && (
          <div className="space-y-6">
            {journals.map((j) => (
              <div
                key={j.id}
                className="border border-gray-700 rounded-lg p-4 bg-gray-900/40"
              >
                {/* Header journal */}
                <div className="mb-3">
                  <p>
                    <span className="font-bold">ID:</span> {j.id}
                  </p>
                  <p>
                    <span className="font-bold">Reference No:</span>{" "}
                    {j.reference_no}
                  </p>
                  <p>
                    <span className="font-bold">Attachment:</span>{" "}
                    {j.attachment}
                  </p>
                  <p>
                    <span className="font-bold">Tx Hash:</span>{" "}
                    <a
                      href={`https://sepolia.etherscan.io/tx/${j.tx_hash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline"
                    >
                      {j.tx_hash.slice(0, 10)}...
                    </a>
                  </p>
                  <p>
                    <span className="font-bold">Created At:</span>{" "}
                    {j.created_at
                      ? new Date(j.created_at).toLocaleString()
                      : "-"}
                  </p>
                </div>

                {/* Nested detail table */}
                <div className="overflow-x-auto border border-gray-700 rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-800 text-gray-300">
                      <tr>
                        <th className="px-4 py-2 text-left">Account No</th>
                        <th className="px-4 py-2 text-left">Account Name</th>
                        <th className="px-4 py-2 text-right">Debit</th>
                        <th className="px-4 py-2 text-right">Credit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {j.details.length > 0 ? (
                        j.details.map((d) => (
                          <tr
                            key={d.id}
                            className="border-t border-gray-700 hover:bg-gray-800/40"
                          >
                            <td className="px-4 py-2">{d.account_no}</td>
                            <td className="px-4 py-2">{d.account_name}</td>
                            <td className="px-4 py-2 text-right">{d.debit}</td>
                            <td className="px-4 py-2 text-right">{d.credit}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={4}
                            className="text-center text-gray-400 px-4 py-2"
                          >
                            No details available
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
