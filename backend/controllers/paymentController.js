// controllers/paymentController.js

const Razorpay = require('razorpay');
const crypto = require('crypto');
const db = require('../config/db');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;

    const options = {
      amount: amount * 100, // paisa
      currency: 'INR',
      receipt: `receipt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);

    res.json(order);

  } catch (err) {
    console.log(err);
    res.status(500).json({
      error: 'Unable to create order'
    });
  }
};

exports.verifyPayment = async (req, res) => {
  try {

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,

      doctor_id,
      amount,

      appointmentData
    } = req.body;

    const body =
      razorpay_order_id +
      "|" +
      razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac(
        'sha256',
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        error: 'Payment verification failed'
      });
    }

    // Save payment

    db.run(
      `
      INSERT INTO payments (
        user_id,
        doctor_id,
        amount,
        payment_mode,
        payment_status,
        transaction_id
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        req.auth.id,
        doctor_id,
        amount,
        'online',
        'success',
        razorpay_payment_id
      ]
    );

    // Create appointment

    db.run(
      `
      INSERT INTO appointments (
        user_id,
        doctor_id,
        date,
        slot,
        patient_name,
        patient_age,
        patient_mobile,
        patient_address,
        reason_to_visit,
        payment_method,
        payment_status,
        appointment_status,
        amount
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,?)
      `,
      [
        req.auth.id,
        doctor_id,
        appointmentData.date,
        appointmentData.slot,
        appointmentData.patient_name,
        appointmentData.patient_age,
        appointmentData.patient_mobile,
        appointmentData.patient_address,
        appointmentData.reason_to_visit,
        'online',
        'paid',
        'booked',
        amount,

      ]
    );

    res.json({
      success: true
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({
      error: 'Verification failed'
    });
  }
};