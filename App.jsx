import { useEffect, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:4000/api" });

function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("store_user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem("store_user", JSON.stringify(user));
      api.defaults.headers.common.Authorization = `Bearer ${user.token}`;
    } else {
      localStorage.removeItem("store_user");
      delete api.defaults.headers.common.Authorization;
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const addToCart = (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.product._id === product._id);
      if (existing) {
        return current.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...current, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId) => {
    setCart((current) =>
      current.filter((item) => item.product._id !== productId),
    );
  };

  const handleAuth = async (type) => {
    try {
      const payload =
        type === "login" ? { email, password } : { name, email, password };
      const response = await api.post(`/auth/${type}`, payload);
      setUser(response.data);
      setMessage(
        `${type === "login" ? "Logged in" : "Registered"} successfully`,
      );
      navigate("/");
    } catch (error) {
      setMessage(error.response?.data?.message || "Authentication failed");
    }
  };

  const placeOrder = async () => {
    if (!user) {
      setMessage("Please log in to place an order");
      return;
    }
    try {
      const items = cart.map((item) => ({
        productId: item.product._id,
        quantity: item.quantity,
      }));
      await api.post("/orders", { items });
      setCart([]);
      setMessage("Order placed successfully");
      navigate("/orders");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to place order");
    }
  };

  const logout = () => {
    setUser(null);
    setCart([]);
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header>
        <Link to="/">
          <h1>Online Store</h1>
        </Link>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/cart">
            Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </Link>
          {user ? (
            <>
              <Link to="/orders">Orders</Link>
              {user.role === "admin" && <span className="badge">Admin</span>}
              <button className="link-button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main>
        {message && <div className="message">{message}</div>}
        <Routes>
          <Route
            path="/"
            element={<Home products={products} onAdd={addToCart} />}
          />
          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                onRemove={removeFromCart}
                onCheckout={placeOrder}
              />
            }
          />
          <Route
            path="/login"
            element={
              <AuthForm
                title="Login"
                onSubmit={() => handleAuth("login")}
                email={email}
                password={password}
                setEmail={setEmail}
                setPassword={setPassword}
              />
            }
          />
          <Route
            path="/register"
            element={
              <AuthForm
                title="Register"
                onSubmit={() => handleAuth("register")}
                email={email}
                password={password}
                name={name}
                setName={setName}
                setEmail={setEmail}
                setPassword={setPassword}
              />
            }
          />
          <Route path="/orders" element={<Orders user={user} api={api} />} />
        </Routes>
      </main>
    </div>
  );
}

function Home({ products, onAdd }) {
  return (
    <div className="grid">
      {products.map((product) => (
        <div key={product._id} className="card">
          <img
            src={product.imageUrl || "https://via.placeholder.com/300"}
            alt={product.name}
          />
          <h2>{product.name}</h2>
          <p>{product.description}</p>
          <div className="card-footer">
            <strong>${product.price.toFixed(2)}</strong>
            <button onClick={() => onAdd(product)}>Add to cart</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Cart({ cart, onRemove, onCheckout }) {
  const total = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  return (
    <div>
      <h2>Shopping Cart</h2>
      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item.product._id} className="cart-row">
              <span>
                {item.product.name} x {item.quantity}
              </span>
              <span>${(item.product.price * item.quantity).toFixed(2)}</span>
              <button
                className="link-button"
                onClick={() => onRemove(item.product._id)}
              >
                Remove
              </button>
            </div>
          ))}
          <div className="cart-total">
            <strong>Total:</strong> ${total.toFixed(2)}
          </div>
          <button className="primary" onClick={onCheckout}>
            Checkout
          </button>
        </>
      )}
    </div>
  );
}

function AuthForm({
  title,
  onSubmit,
  name,
  email,
  password,
  setName,
  setEmail,
  setPassword,
}) {
  return (
    <div className="auth-card">
      <h2>{title}</h2>
      {name !== undefined && (
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} />
        </label>
      )}
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <button className="primary" onClick={onSubmit}>
        {title}
      </button>
    </div>
  );
}

function Orders({ user, api }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) return;
    api
      .get("/orders")
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err));
  }, [user]);

  if (!user) {
    return <p>Please login to see your orders.</p>;
  }

  return (
    <div>
      <h2>Orders</h2>
      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card">
            <div className="order-head">
              <span>Order #{order._id.slice(-6)}</span>
              <span>{order.status}</span>
            </div>
            <div>Total: ${order.total.toFixed(2)}</div>
            <div>Items:</div>
            <ul>
              {order.items.map((item) => (
                <li key={item.product}>
                  {item.name} × {item.quantity}
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
