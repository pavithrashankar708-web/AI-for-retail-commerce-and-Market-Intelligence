const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { authenticate, authorize } = require("../middleware/auth");

const router = express.Router();

router.post("/", authenticate, async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items are required" });
    }

    const products = await Product.find({
      _id: { $in: items.map((item) => item.productId) },
    });
    if (products.length !== items.length) {
      return res.status(400).json({ message: "Some products were not found" });
    }

    const orderItems = items.map((item) => {
      const product = products.find((p) => p._id.toString() === item.productId);
      return {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity || 1,
      };
    });

    const total = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const order = new Order({ user: req.user._id, items: orderItems, total });
    await order.save();

    res.status(201).json(order);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to create order", error: error.message });
  }
});

router.get("/", authenticate, async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { user: req.user._id };
    const orders = await Order.find(query)
      .populate("user", "name email role")
      .populate("items.product", "name price");
    res.json(orders);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to load orders", error: error.message });
  }
});

router.put(
  "/:id/status",
  authenticate,
  authorize(["admin"]),
  async (req, res) => {
    try {
      const { status } = req.body;
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ message: "Order not found" });
      order.status = status;
      await order.save();
      res.json(order);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Failed to update order", error: error.message });
    }
  },
);

module.exports = router;
