import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import ProductDetails from "./pages/ProductDetails";
import Profile from "./pages/Profile";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

import AdminOrders from "./pages/admin/Orders";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";

import Promotions from "./pages/admin/Promotions";
import AdminLayout from "./components/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import OrderDetails from "./pages/OrderDetails";
import Products from "./pages/admin/Products";
import Categories from "./pages/admin/Categories";
import Users from "./pages/admin/Users";
import Settings from "./pages/admin/Settings";
import HeroImages from "./pages/admin/HeroImages";
import Favorites from "./pages/Favorites";
import AdminLogin from "./pages/AdminLogin";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>

            {/* ==================== */}
            {/* Customer Routes       */}
            {/* ==================== */}

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/products/:id"
              element={<ProductDetails />}
            />
            <Route path="/favorites" element={<Favorites />} />
            {/* ==================== */}
            {/* Protected Customer    */}
            {/* ==================== */}

            <Route
              element={<ProtectedRoute />}
            >
              <Route
                path="/profile"
                element={<Profile />}
              />

              <Route
                path="/cart"
                element={<Cart />}
              />

              <Route
                path="/checkout"
                element={<Checkout />}
              />

              <Route
                path="/my-orders"
                element={<MyOrders />}
              />

              <Route
                path="/orders/:id"
                element={<OrderDetails />}
              />
            </Route>
            {/* ==================== */}
{/* Admin Login           */}
{/* ==================== */}

<Route
  path="/admin/login"
  element={<AdminLogin />}
/>
            {/* ==================== */}
            {/* Protected Admin       */}
            {/* ==================== */}

            <Route
              element={<AdminProtectedRoute />}
            >
              <Route
                path="/admin"
                element={<AdminLayout />}
              >
                <Route
                  index
                  element={<Dashboard />}
                />

                <Route
                  path="promotions"
                  element={<Promotions />}
                />
                <Route
  path="hero"
  element={<HeroImages />}
/>

                <Route
                  path="orders"
                  element={<AdminOrders />}
                />

                <Route
                  path="products"
                  element={<Products />}
                />

                <Route
                  path="categories"
                  element={<Categories />}
                />

                <Route
                  path="settings"
                  element={<Settings />}
                />

                <Route
                  path="users"
                  element={<Users />}
                />
              </Route>
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
