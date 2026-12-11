import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

// 1. Configuration
dotenv.config({ path: "./.env" });

const app = express();
app.set("trust proxy", 1);
const port = process.env.PORT || 4000;
const isProduction = process.env.NODE_ENV === "production";

app.disable("x-powered-by");

// 2. Security Headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  next();
});

// 3. CORS & Body Parsers
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean)
  : [];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        const err = new Error("Not allowed by CORS");
        err.statusCode = 403;
        callback(err);
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  }),
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "256kb" }));
app.use(cookieParser());
app.use(morgan("dev"));
app.set("json spaces", 2);

import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import adminRouter from "./routes/admin.routes.js";
import ticketRouter from "./routes/ticket.routes.js";
import contactRouter from "./routes/contact.routes.js";
import umrahRouter from "./routes/umrah.routes.js";

// 4. Routes
app.get("/api/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Backend API is working successfully!",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/tickets", ticketRouter);
app.use("/api/v1/contact", contactRouter);
app.use("/api/v1/umrah", umrahRouter);

// 5. 404 Handler for Unknown API Routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    errors: [],
  });
});

// 6. Global Error Handler (Sanitized & Handles Multer/Mongoose/CORS Errors Cleanly)
app.use((err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong";

  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded file is too large. Please upload a smaller file."
        : err.message || "File upload error";
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "ID"} format`;
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message =
      Object.values(err.errors || {})
        .map((e) => e.message)
        .join(", ") || "Validation failed";
  } else if (err.code === 11000) {
    statusCode = 409;
    const dupField = Object.keys(err.keyValue || {})[0] || "field";
    message = `Duplicate value for ${dupField}. Please use a unique value.`;
  } else if (statusCode >= 500 && isProduction) {
    message = "Internal server error. Please try again later.";
  }

  if (statusCode >= 500) {
    console.error("[Server Error]", err.stack || err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || [],
  });
});

// 7. Database Connection (with Pooling) & Graceful Shutdown
let server = null;

mongoose
  .connect(process.env.MONGODB_URI, {
    maxPoolSize: 20,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  })
  .then((connectionInstance) => {
    console.log(
      `MONGODB Connected Successfully !! Host: ${connectionInstance.connection.host}`,
    );
    server = app.listen(port, () => {
      console.log("Server is successfully running on port: ", port);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection Failed:", error);
    process.exit(1);
  });

const gracefulShutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Closing HTTP server and MongoDB connection...`);
  if (server) {
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  } else {
    await mongoose.connection.close();
    process.exit(0);
  }
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
