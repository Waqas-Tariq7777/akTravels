import mongoose, { Schema } from "mongoose";

const userSignInSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    signInAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    ipAddress: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

userSignInSchema.index({ signInAt: -1 });
userSignInSchema.index({ user: 1, signInAt: -1 });

export const UserSignIn = mongoose.model("UserSignIn", userSignInSchema);

