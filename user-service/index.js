require("dotenv").config();
const express = require("express");

const rabbitmq = require("./config/rabbitmq");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.APP_PORT || 3002;
const connectDB = require("./config/connectDB");

const userRoutes = require("./routes/UserRoute");
app.use("/api/users", userRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: err.message,
  });
});

app.listen(PORT, async () => {
  console.log(`User service is running on http://localhost:${PORT}`);
  try {
    await rabbitmq.connect();
    await rabbitmq.consumeFromQueue("book_created", (message) => {
      console.log("📚 [Consumer] Event book.created diterima:", message);
    });
    await rabbitmq.consumeFromQueue("book_updated", (message) => {
      console.log("📝 [Consumer] Event book.updated diterima:", message);
    });
    await rabbitmq.consumeFromQueue("book_deleted", (message) => {
      console.log("🗑️ [Consumer] Event book.deleted diterima:", message);
    });
    console.log("✓ RabbitMQ Consumer aktif - listening for book events");
  } catch (err) {
    console.error("❌ Gagal menjalankan RabbitMQ Consumer:", err.message);
  }
});

connectDB();
