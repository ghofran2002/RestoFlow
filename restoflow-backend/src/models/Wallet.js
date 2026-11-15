const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      default: null,
      unique: true,
      sparse: true,
      index: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: [0, 'Balance cannot be negative'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wallet', walletSchema);