import mongoose, { Schema } from "mongoose";

const umrahGroupSchema = new Schema(
  {
    groupCode: {
      type: String,
      required: [true, "Group code is required (e.g. UG-KHI-01)"],
      unique: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Umrah group title is required"],
      trim: true,
      index: true,
    },
    sector: {
      type: String,
      required: [
        true,
        "Sector is required (e.g. KHI-JED, LHE-JED, ISB-JED, SKT-JED, MUX-JED, LHE-JED-MED)",
      ],
      trim: true,
      uppercase: true,
      index: true,
    },
    airline: {
      type: Schema.Types.ObjectId,
      ref: "UmrahAirline",
      required: [true, "Airline reference is required"],
      index: true,
    },
    flight: {
      type: Schema.Types.ObjectId,
      ref: "UmrahFlight",
      required: [true, "Associated flight is required"],
      index: true,
    },
    departureDate: {
      type: Date,
      required: [true, "Departure date is required"],
      index: true,
    },
    returnDate: {
      type: Date,
      default: null,
    },
    durationDays: {
      type: Number,
      required: [true, "Duration in days is required"],
      min: [1, "Duration must be at least 1 day"],
    },
    totalNights: {
      type: Number,
      default: 14,
      min: [0, "Total nights cannot be negative"],
    },
    totalSeats: {
      type: Number,
      required: [true, "Total seats is required"],
      min: [1, "Total seats must be at least 1"],
      default: 50,
    },
    availableSeats: {
      type: Number,
      required: [true, "Available seats is required"],
      min: [0, "Available seats cannot be negative"],
      default: 50,
    },
    status: {
      type: String,
      enum: ["active", "closed", "sold-out", "cancelled", "draft"],
      default: "active",
      index: true,
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    minSharingPrice: {
      type: Number,
      default: 0,
      index: true,
    },
    packagesCount: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

// Compound indexes for high-speed multi-field queries and sorting
umrahGroupSchema.index({ status: 1, isAvailable: 1, departureDate: 1 });
umrahGroupSchema.index({ isAvailable: 1, status: 1, departureDate: 1, minSharingPrice: 1 });
umrahGroupSchema.index({ sector: 1, airline: 1, departureDate: 1 });

export const UmrahGroup = mongoose.model("UmrahGroup", umrahGroupSchema);

