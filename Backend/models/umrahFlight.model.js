import mongoose, { Schema } from "mongoose";

const umrahFlightSchema = new Schema(
  {
    flightReferenceNumber: {
      type: String,
      required: [true, "Flight reference number is required (e.g. FL-SV-739-KHI)"],
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
    },
    airline: {
      type: Schema.Types.ObjectId,
      ref: "UmrahAirline",
      required: [true, "Airline reference is required"],
      index: true,
    },
    airlineName: {
      type: String,
      trim: true,
      default: "",
    },
    airlineLogo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    sector: {
      type: String,
      required: [true, "Sector is required (e.g. KHI-JED, LHE-JED, ISB-JED, SKT-JED, MUX-JED, LHE-JED-MED)"],
      trim: true,
      uppercase: true,
      index: true,
    },
    flightNumber: {
      type: String,
      required: [true, "Flight number is required (e.g. SV 739, PK 713)"],
      trim: true,
      uppercase: true,
    },
    returnFlightNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    departureAirport: {
      type: String,
      required: [true, "Departure airport is required (e.g. KHI, LHE, ISB, SKT, MUX)"],
      trim: true,
      uppercase: true,
    },
    arrivalAirport: {
      type: String,
      required: [true, "Arrival airport is required (e.g. JED, MED)"],
      trim: true,
      uppercase: true,
    },
    returnDepartureAirport: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    returnArrivalAirport: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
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
    departureTime: {
      type: String,
      required: [true, "Departure time is required (e.g. 03:45 or 14:15)"],
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: [true, "Arrival time is required (e.g. 07:30 or 18:20)"],
      trim: true,
    },
    returnDepartureTime: {
      type: String,
      trim: true,
      default: "",
    },
    returnArrivalTime: {
      type: String,
      trim: true,
      default: "",
    },
    tripType: {
      type: String,
      enum: ["one-way", "two-way"],
      default: "two-way",
    },
    baggageAllowance: {
      type: String,
      required: [true, "Baggage allowance is required (e.g. 30+07 KG, 2x23 KG)"],
      trim: true,
      default: "30+07 KG",
    },
    returnBaggageAllowance: {
      type: String,
      trim: true,
      default: "",
    },
    totalNights: {
      type: Number,
      required: [true, "Total nights is required"],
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
      enum: ["scheduled", "active", "completed", "cancelled"],
      default: "scheduled",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

umrahFlightSchema.index({ sector: 1, departureDate: 1, airline: 1 });

export const UmrahFlight = mongoose.model("UmrahFlight", umrahFlightSchema);

