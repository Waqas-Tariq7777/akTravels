import mongoose, { Schema } from "mongoose";

const umrahAirlineSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Airline name is required"],
      trim: true,
      unique: true,
      index: true,
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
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
    country: {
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

export const UmrahAirline = mongoose.model("UmrahAirline", umrahAirlineSchema);

