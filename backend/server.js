import express from "express";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";
import { router } from "./routes/user.route.js";
import multer from "multer";
import cors from "cors";

const app = express();
dotenv.config();

app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);

app.use(express.json());

app.use("/uploads", express.static("uploads"));

app.use("/api/v1", router);

// page not found route
app.use((req, res) => {
  return res.status(404).json({
    message: "Page Not Found 404 !",
  });
});

// error handling route
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err?.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        field: err?.field,
        message: "file large !",
      });
    }
    return res.status(400).json({
      type: "multer",
      message: err.message,
    });
  }

  return res.status(400).json({
    type: err.type,
    message: err.message,
  });
});

const startServer = async () => {
  try {
     await connectDB();

    app.listen(process.env.PORT, () => {
      console.log("server started.");
    });
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

startServer();
