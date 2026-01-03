const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },

    deliverCharge:{
      type:String,
      default: "60",
      required: true
    },

    deliveryAddress: {
      name: { type: String, required: true },
      mobile: { type: String, required: true },
      house: { type: String, required: true },
      area: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, required: true },
      addressType: { type: String, required: true },
    },

    paymentMethod: {
      type: String,
      enum: ["COD", "ONLINE"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED"],
      default: "PENDING",
    },

    totalPrice: {
      type: String,
      required: true,
    },

    orderStatus: {
      type: String,
      enum: [
        "ORDER PLACED",
        "CONFIRMED",
        "PACKED",
        "SHIPPED",
        "OUT FOR DELIVERY",
        "DELIVERED",
        "CANCELLED",
      ],
      default: "ORDER PLACED",
    },

  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
