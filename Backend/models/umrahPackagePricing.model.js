import mongoose, { Schema } from "mongoose";

const umrahPackagePricingSchema = new Schema(
  {
    package: {
      type: Schema.Types.ObjectId,
      ref: "UmrahPackage",
      required: [true, "Package reference is required"],
      unique: true,
      index: true,
    },
    umrahGroup: {
      type: Schema.Types.ObjectId,
      ref: "UmrahGroup",
      required: [true, "Umrah group reference is required"],
      index: true,
    },
    currency: {
      type: String,
      default: "PKR",
      trim: true,
      uppercase: true,
    },
    // 4 Primary Pricing Categories
    sharingPrice: {
      type: Number,
      required: [true, "Sharing price in PKR is required"],
      min: [0, "Sharing price cannot be negative"],
      index: true,
    },
    quadPrice: {
      type: Number,
      required: [true, "Quad room price in PKR is required"],
      min: [0, "Quad price cannot be negative"],
    },
    triplePrice: {
      type: Number,
      required: [true, "Triple room price in PKR is required"],
      min: [0, "Triple price cannot be negative"],
    },
    doublePrice: {
      type: Number,
      required: [true, "Double room price in PKR is required"],
      min: [0, "Double price cannot be negative"],
    },
    // Additional pricing tiers
    childWithoutBedPrice: {
      type: Number,
      default: 0,
      min: [0, "Child price cannot be negative"],
    },
    infantPrice: {
      type: Number,
      default: 0,
      min: [0, "Infant price cannot be negative"],
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const UmrahPackagePricing = mongoose.model(
  "UmrahPackagePricing",
  umrahPackagePricingSchema
);

