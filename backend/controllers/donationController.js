import pool from "../config/db.js";
import crypto from "crypto";

// @desc    Donate Money
// @route   POST /api/donations/money
// @access  Private/Donor
export const donateMoney = async (req, res) => {
    const { ngo_id, amount } = req.body;
    const donor_id = req.user.id;

    try {
        // Basic validation
        if (!ngo_id || !amount || amount <= 0) {
            return res.status(400).json({ message: "Valid NGO ID and amount are required" });
        }

        // Simulate Payment Gateway Link / Transaction ID Generation
        const transaction_id = `TXN_${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
        const payment_status = "completed"; // Simulating successful payment

        // First record the donation type money
        const [donation] = await pool.query(
            "INSERT INTO Donations (donor_id, ngo_id, donation_type) VALUES (?, ?, 'money')",
            [donor_id, ngo_id]
        );

        const donation_id = donation.insertId;

        // Then record the payment
        await pool.query(
            "INSERT INTO Payments (donation_id, donor_id, ngo_id, amount, transaction_id, payment_status) VALUES (?, ?, ?, ?, ?, ?)",
            [donation_id, donor_id, ngo_id, amount, transaction_id, payment_status]
        );

        res.status(201).json({
            message: "Monetary donation successful",
            transaction_id,
            amount,
            payment_status,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Donate Item
// @route   POST /api/donations/item
// @access  Private/Donor
export const donateItem = async (req, res) => {
    const { ngo_id, item_name, quantity, description } = req.body;
    const donor_id = req.user.id;

    try {
        if (!ngo_id || !item_name || !quantity) {
            return res.status(400).json({ message: "NGO ID, Item Name, and Quantity are required" });
        }

        await pool.query(
            "INSERT INTO Donations (donor_id, ngo_id, donation_type, item_name, quantity, description) VALUES (?, ?, 'item', ?, ?, ?)",
            [donor_id, ngo_id, item_name, quantity, description]
        );

        res.status(201).json({ message: "Item donation successful, NGO notified" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// @desc    Get Donor's History
// @route   GET /api/donations/history
// @access  Private/Donor
export const getDonorHistory = async (req, res) => {
    const donor_id = req.user.id;

    try {
        const [donations] = await pool.query(
            `SELECT d.id, d.donation_type, d.item_name, d.quantity, d.created_at, n.ngo_name, 
              p.amount, p.payment_id, p.status 
       FROM Donations d
       JOIN NGOs n ON d.ngo_id = n.id
       LEFT JOIN Payments p ON d.id = p.donation_id
       WHERE d.donor_id = ?
       ORDER BY d.created_at DESC`,
            [donor_id]
        );

        res.json(donations);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};
