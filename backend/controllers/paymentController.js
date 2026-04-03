import Razorpay from "razorpay";
import crypto from "crypto";
import pool from "../config/db.js";
import dotenv from "dotenv";

dotenv.config();

export const createOrder = async (req, res) => {
  try {
    const { amount } = req.body; // Amount in INR
    if (!amount) {
      return res.status(400).json({ message: "Amount is required" });
    }

    // Mock order creation since we are bypassing actual Razorpay
    const mockOrder = {
      id: `order_mock_${Math.floor(Math.random() * 1000000)}`,
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: `receipt_mock_${Math.floor(Math.random() * 10000)}`,
      status: "created"
    };

    res.json(mockOrder);
  } catch (error) {
    console.error("Error creating mock order:", error);
    res.status(500).json({ message: "Failed to create order" });
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount,
      ngo_id
    } = req.body;

    const donor_id = req.user.id; // user ID from token

    // Bypassing real signature check for the Mock Payment Gateway
    // In a real environment, you MUST verify the razorpay_signature here
    const isMockVerified = razorpay_order_id && razorpay_payment_id;

    if (isMockVerified) {
      // Payment is verified
      const connection = await pool.getConnection();
      
      try {
        await connection.beginTransaction();
        
        // 1. Store in Donations table (because the dashboard uses it)
        const [donationResult] = await connection.query(
          `INSERT INTO Donations (donor_id, ngo_id, donation_type) 
           VALUES (?, ?, 'money')`,
          [donor_id, ngo_id]
        );
        
        const donation_id = donationResult.insertId;

        // 2. Store in Payments table
        await connection.query(
          `INSERT INTO Payments (donation_id, donor_id, ngo_id, amount, payment_id, order_id, status)
           VALUES (?, ?, ?, ?, ?, ?, 'completed')`,
          [donation_id, donor_id, ngo_id, amount, razorpay_payment_id, razorpay_order_id]
        );

        await connection.commit();
        res.status(200).json({ message: "Payment verified successfully" });
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    } else {
      res.status(400).json({ message: "Invalid signature" });
    }
  } catch (error) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getPaymentHistory = async (req, res) => {
  try {
    const donor_id = req.user.id;
    const [payments] = await pool.query(
      `SELECT p.id, p.amount, p.payment_id, p.order_id, p.status, p.created_at, n.ngo_name
       FROM Payments p
       JOIN NGOs n ON p.ngo_id = n.id
       WHERE p.donor_id = ?
       ORDER BY p.created_at DESC`,
      [donor_id]
    );
    res.json(payments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
