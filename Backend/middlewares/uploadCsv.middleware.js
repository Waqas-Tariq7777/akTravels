import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedMimes = [
    "text/csv",
    "text/plain",
    "application/vnd.ms-excel",
    "application/csv",
    "text/x-csv",
    "application/x-csv",
    "text/comma-separated-values",
    "text/x-comma-separated-values",
  ];

  const hasCsvExtension =
    file.originalname && file.originalname.toLowerCase().endsWith(".csv");

  if (allowedMimes.includes(file.mimetype) || hasCsvExtension) {
    cb(null, true);
  } else {
    cb(
      new Error("Invalid file type. Please upload a valid CSV file (.csv)."),
      false
    );
  }
};

export const uploadCsv = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

