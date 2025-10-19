require('dotenv').config({ path: `.env.${process.env.NODE_ENV}` })
const express = require("express");
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require("morgan");
const logger = require("./utils/logger")
const app = express();
 
// checking logs
// logger.warn("warning information-->")
// logger.info("info information")
// logger.debug("debug information")

// Set various HTTP headers to secure the app
app.use(
  helmet({
    // Protects against cross-site scripting attacks
    xssFilter: true,
  })
);

// Enable CORS with whitelist from environment variable
const allowedOrigins = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : [];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));


// Use 'combined' for production and 'dev' for development
const format = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
app.use(morgan(format));


// Limit payload to prevent DoS attacks
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

// ===== Static Files ===== //
app.use(express.static("public"));

// ===== Cookie Parser ===== //
app.use(cookieParser());

// ===== Routes ===== //


app.get("/health-check", (req, res) => {
  res.status(200).json({message:"Server is up"});
});


// Catch all unknown routes
app.use((req, res, next) => {
  res.status(404).json({ error: "Something went wrong" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    error: err.message || "Internal Server Error",
  });
});

// ===== Start Server ===== //
const PORT = process.env.PORT || 3000;  
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
});
 