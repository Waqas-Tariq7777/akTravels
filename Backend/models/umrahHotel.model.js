import mongoose, { Schema } from "mongoose";

const umrahHotelSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Hotel name is required"],
      trim: true,
      index: true,
    },
    city: {
      type: String,
      required: [true, "City is required (Makkah or Madinah)"],
      enum: {
        values: ["Makkah", "Madinah"],
        message: "City must be either Makkah or Madinah",
      },
      index: true,
    },
    distanceFromHaram: {
      type: String,
      trim: true,
      default: "", // e.g. "350 meters", "500m"
    },
    distanceFromMasjidNabawi: {
      type: String,
      trim: true,
      default: "", // e.g. "200 meters", "300m"
    },
    distance: {
      type: String,
      trim: true,
      default: "", // generic distance representation if needed
    },
    shuttleService: {
      available: {
        type: Boolean,
        default: false,
      },
      details: {
        type: String,
        trim: true,
        default: "", // e.g. "24/7 complimentary shuttle to Haram"
      },
    },
    location: {
      address: {
        type: String,
        trim: true,
        default: "",
      },
      latitude: {
        type: Number,
        default: null,
      },
      longitude: {
        type: Number,
        default: null,
      },
      mapUrl: {
        type: String,
        trim: true,
        default: "",
      },
    },
    starRating: {
      type: Number,
      min: 1,
      max: 5,
      default: 4,
    },
    images: [
      {
        url: { type: String, default: "" },
        publicId: { type: String, default: "" },
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

umrahHotelSchema.index({ city: 1, name: 1 });

export const UmrahHotel = mongoose.model("UmrahHotel", umrahHotelSchema);

