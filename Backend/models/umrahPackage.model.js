import mongoose, { Schema } from "mongoose";

const umrahPackageSchema = new Schema(
  {
    packageId: {
      type: String,
      required: [true, "Package unique ID is required (e.g. PKG-KHI-01)"],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    packageName: {
      type: String,
      trim: true,
      default: "",
    },
    umrahGroup: {
      type: Schema.Types.ObjectId,
      ref: "UmrahGroup",
      required: [true, "Associated Umrah Group is required"],
      index: true,
    },
    makkahHotel: {
      type: Schema.Types.ObjectId,
      ref: "UmrahHotel",
      required: [true, "Makkah hotel reference is required"],
      index: true,
    },
    madinahHotel: {
      type: Schema.Types.ObjectId,
      ref: "UmrahHotel",
      required: [true, "Madinah hotel reference is required"],
      index: true,
    },
    totalMakkahNights: {
      type: Number,
      required: [true, "Total Makkah nights is required"],
      min: [0, "Total Makkah nights cannot be negative"],
    },
    totalMadinahNights: {
      type: Number,
      required: [true, "Total Madinah nights is required"],
      min: [0, "Total Madinah nights cannot be negative"],
    },
    totalDuration: {
      type: Number,
      required: [true, "Total package duration is required"],
      min: [1, "Total package duration must be at least 1"],
    },
    pricing: {
      type: Schema.Types.ObjectId,
      ref: "UmrahPackagePricing",
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

umrahPackageSchema.index({ umrahGroup: 1, isAvailable: 1, createdAt: -1 });

export const UmrahPackage = mongoose.model("UmrahPackage", umrahPackageSchema);

