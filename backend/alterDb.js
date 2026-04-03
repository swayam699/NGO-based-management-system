import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), ".env") });

async function alterDb() {
  try {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_NAME || "ngo_donation_db"
    });

    console.log("Connected. Altering tables...");

    try {
      await conn.query("ALTER TABLE Payments CHANGE transaction_id payment_id VARCHAR(255) UNIQUE");
      console.log("Renamed transaction_id to payment_id");
    } catch (e) {
      console.log("transaction_id rename might have already run:", e.message);
    }
    
    try {
      await conn.query("ALTER TABLE Payments ADD COLUMN order_id VARCHAR(255) AFTER payment_id");
      console.log("Added order_id column");
    } catch (e) {
      console.log("order_id column might already exist:", e.message);
    }

    try {
      await conn.query("ALTER TABLE Payments CHANGE payment_status status ENUM('pending', 'completed', 'failed') DEFAULT 'pending'");
      console.log("Renamed payment_status to status");
    } catch (e) {
      console.log("payment_status rename might have already run:", e.message);
    }

    await conn.end();
    console.log("Done.");
  } catch(e) {
      console.error(e);
  }
}
alterDb();
