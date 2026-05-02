import mongoose, { Schema } from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    consumer: {
      type: Schema.Types.ObjectId,
      ref: "Consumer",
      required: true,
    },

    seller: {
      type: Schema.Types.ObjectId,
      ref: "Seller",
      required: true,
    },

    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        variant: {
          type: Schema.Types.ObjectId,
          ref: "ProductVariant",
          required: false,
        },

        quantity: {
          type: Number,
          required: true,
        },
      },
    ],

    totalAmount: {
      type: Number,
      required: true,
    },


    deliveryLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat]
        required: true,
      },
    },

    pickupLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat]
      },
    },

    orderType: {
      type: String,
      enum: ["express", "featured", "standard"],
      required: true,
    },

    is_try_and_buy: {
      type: Boolean,
      default: false,
    },

    trial_duration: {
      type: Number,
      default: 10, // minutes
    },

    shippingAddress: {
      type: Schema.Types.ObjectId,
      ref: "Address",
      required: true,
    },

    OrderStatus: {
      type: String,
      enum: ["pending", "accepted", "ready_to_pickup", "picked_up", "out_for_delivery", "out_for_trial", "delivered", "returned", "cancelled"],
      default: "pending",
    },

    logisticPartner: {
      type: Schema.Types.ObjectId,
      ref: "LogisticPartner",
      default: null,
    },

    paymentMethod: {
      type: String,
      enum: ["credit_card", "debit_card", "upi", "net_banking", "cash_on_delivery", "wallet"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed", "refunded"],
      default: "pending",
    },

    paymentDetails: {
      transactionId: {
        type: String,
        default: null,
      },
      paidAmount: {
        type: Number,
        default: 0,
      },
      paymentDate: {
        type: Date,
        default: null,
      },
      refundAmount: {
        type: Number,
        default: 0,
      },
      refundDate: {
        type: Date,
        default: null,
      },
    },
  },
  { timestamps: true }
);

orderSchema.index({ deliveryLocation: "2dsphere" });
orderSchema.index({ pickupLocation: "2dsphere" });

export const Order = mongoose.model("Order", orderSchema);