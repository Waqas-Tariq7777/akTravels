import mongoose, { Schema } from "mongoose";

const ticketSubcategorySchema = new Schema(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "TicketCategory",
      required: [true, "Parent category is required"],
      index: true,
    },
    name: {
      type: String,
      required: [true, "Subcategory name/route is required (e.g. ISB-DXB or ISB-MED-ISB)"],
      trim: true,
      index: true,
    },
    airlineName: {
      type: String,
      required: [true, "Airline name is required"],
      trim: true,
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
    tripType: {
      type: String,
      enum: ["one-way", "two-way"],
      default: "one-way",
    },
    origin: {
      type: String,
      trim: true,
      default: "",
    },
    destination: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index to support efficient lookup by category, route name, and trip type
ticketSubcategorySchema.index({ category: 1, name: 1, tripType: 1 });
ticketSubcategorySchema.index({ category: 1, isActive: 1 });

export const TicketSubcategory = mongoose.model("TicketSubcategory", ticketSubcategorySchema);
