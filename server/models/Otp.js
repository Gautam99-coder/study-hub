const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 } // TTL index automatically deletes doc after 10 mins (600 seconds)
});

module.exports = mongoose.model("Otp", otpSchema);
