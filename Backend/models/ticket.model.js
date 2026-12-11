import mongoose, { Schema } from "mongoose";

const ticketSchema = new Schema(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "TicketCategory",
      required: [true, "Main Category is required"],
      index: true,
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: "TicketSubcategory",
      required: [true, "Subcategory is required"],
      index: true,
    },
    flightNumber: {
      type: String,
      required: [true, "Flight number is required (e.g. PK 713 or PF 784)"],
      trim: true,
      uppercase: true,
    },
    returnFlightNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    airlineName: {
      type: String,
      trim: true,
      default: "",
    },
    airlineLogo: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },
    departureAirport: {
      type: String,
      required: [true, "Departure airport / origin is required (e.g. ISB)"],
      trim: true,
      uppercase: true,
    },
    destinationAirport: {
      type: String,
      required: [true, "Destination airport is required (e.g. MED or DXB)"],
      trim: true,
      uppercase: true,
    },
    returnDepartureAirport: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    returnDestinationAirport: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    returnOriginAirport: {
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
      required: [true, "Departure time is required (e.g. 04:35 or 12:10)"],
      trim: true,
    },
    arrivalTime: {
      type: String,
      required: [true, "Arrival time is required (e.g. 08:00 or 14:55)"],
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
      default: "one-way",
    },
    baggage: {
      type: String,
      required: [true, "Baggage allowance is required (e.g. 30+07 KG, 20+07 KG)"],
      trim: true,
      default: "20+07 KG",
    },
    returnBaggage: {
      type: String,
      trim: true,
      default: "",
    },
    meal: {
      type: String,
      trim: true,
      default: "Yes",
    },
    price: {
      type: Number,
      required: [true, "Ticket price is required"],
      min: [0, "Ticket price cannot be negative"],
    },
    currency: {
      type: String,
      default: "PKR",
      trim: true,
      uppercase: true,
    },
    availableSeats: {
      type: Number,
      default: 10,
      min: [0, "Available seats cannot be negative"],
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

// High-performance compound indexes for fast lookups, sorting, and duplicate checking
ticketSchema.index({ category: 1, subcategory: 1, departureDate: 1 });
ticketSchema.index({ subcategory: 1, isActive: 1, createdAt: -1 });
ticketSchema.index({ subcategory: 1, isActive: 1, departureDate: 1 });
ticketSchema.index({ category: 1, isActive: 1, createdAt: -1 });
ticketSchema.index({ category: 1, subcategory: 1, flightNumber: 1, tripType: 1, departureDate: 1 });
ticketSchema.index({ departureAirport: 1, destinationAirport: 1, departureDate: 1 });

export const Ticket = mongoose.model("Ticket", ticketSchema);
