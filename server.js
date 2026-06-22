const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const orderRoutes = require("./routes/orders");
const User = require("./models/User");

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const mongoUri =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/online-store";
const port = process.env.PORT || 4000;

mongoose
  .connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log("Connected to MongoDB");
    const adminEmail = process.env.ADMIN_EMAIL || "admin@store.local";
    const existingAdmin = await User.findOne({
      email: adminEmail.toLowerCase(),
    });
    if (!existingAdmin) {
      const admin = new User({
        name: "Store Admin",
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD || "Admin@123",
        role: "admin",
      });
      await admin.save();
      console.log(`Seeded admin user: ${adminEmail}`);
    }
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Online store backend is running." });
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});
