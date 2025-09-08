import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// 🔗 Pool koneksi ke MySQL
const db = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "journal_block", // pastikan sesuai
});

// ✅ Root check
app.get("/", (req, res) => {
  res.send("✅ Journal DApp API is running...");
});

// 1️⃣ Simpan journal
app.post("/api/journal", async (req, res) => {
  try {
    const { reference_no, attachment, tx_hash, accounts } = req.body;

    const [result] = await db.query(
      `INSERT INTO journal_entries (reference_no, attachment, tx_hash, created_at) 
       VALUES (?, ?, ?, NOW())`,
      [reference_no, attachment, tx_hash]
    );

    const journalId = result.insertId;

    for (const acc of accounts) {
      await db.query(
        `INSERT INTO journal_details (journal_id, account_no, account_name, debit, credit) 
         VALUES (?, ?, ?, ?, ?)`,
        [journalId, acc.no, acc.name, acc.debit, acc.credit]
      );
    }

    res.json({ message: "✅ Journal saved to DB", journalId });
  } catch (err) {
    console.error("❌ DB Error:", err);
    res.status(500).json({ error: "❌ Database error" });
  }
});

// 2️⃣ Ambil data journal (nested)
app.get("/api/journal_block", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT je.id, je.reference_no, je.attachment, je.tx_hash, je.created_at,
             jd.id AS detail_id, jd.account_no, jd.account_name, jd.debit, jd.credit
      FROM journal_entries je
      LEFT JOIN journal_details jd ON je.id = jd.journal_id
      ORDER BY je.created_at DESC
    `);

    const journals = {};
    rows.forEach((row) => {
      if (!journals[row.id]) {
        journals[row.id] = {
          id: row.id,
          reference_no: row.reference_no,
          attachment: row.attachment,
          tx_hash: row.tx_hash,
          created_at: row.created_at,
          details: [],
        };
      }
      if (row.detail_id) {
        journals[row.id].details.push({
          id: row.detail_id,
          account_no: row.account_no,
          account_name: row.account_name,
          debit: row.debit,
          credit: row.credit,
        });
      }
    });

    res.json(Object.values(journals));
  } catch (err) {
    console.error("❌ Fetch journal_block error:", err);
    res.status(500).json({ error: err.message });
  }
});

// 🚀 Start server
app.listen(5000, () =>
  console.log("✅ Server running on http://localhost:5000")
);
