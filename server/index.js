import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoutes from "./routes/user.route.js";

dotenv.config();

const app = express();

// ✅ Fix: Proper CORS setup for credentials
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);
      
      // Allow localhost on any port for development
      if (origin.startsWith('http://localhost:')) {
        return callback(null, true);
      }
      
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true, // allow credentials (cookies/headers)
  })
);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploads directory statically
app.use("/uploads", express.static("uploads"));

// Test route to verify static file serving
app.get("/test-uploads", (req, res) => {
  res.json({ 
    message: "Static file serving is working",
    uploadsPath: "uploads/",
    testUrl: "/uploads/test.jpg"
  });
});

// Routes
app.use("/api", userRoutes);

// Connect DB and start server
connectDB();
app.listen(process.env.PORT || 8000,'0.0.0.0', () =>//
  console.log("Server running on port " + (process.env.PORT || 8000))
);
