import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const MyOrders = lazy(() => import("./pages/MyOrders"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Profile = lazy(() => import("./pages/Profile"));
const AdminOrders = lazy(() => import("./pages/admin/Orders"));
const Promotions = lazy(() => import("./pages/admin/Promotions"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const OrderDetails = lazy(() => import("./pages/OrderDetails"));
const Products = lazy(() => import("./pages/admin/Products"));
const Categories = lazy(() => import("./pages/admin/Categories"));
const Users = lazy(() => import("./pages/admin/Users"));
const Settings = lazy(() => import("./pages/admin/Settings"));
const HeroImages = lazy(() => import("./pages/admin/HeroImages"));
const Favorites = lazy(() => import("./pages/Favorites"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const PromotionsPage = lazy(() => import("./pages/Promotions"));
const AdminPoster = lazy(() => import("./pages/admin/Poster"));
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import PromoPopup from "./components/PromoPopup";

function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div
            className="flex min-h-screen items-center justify-center bg-cream text-muted"
            role="status"
          >
            Loading page...
          </div>
        }
      >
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
                                 <Route path="/promotions" element={<PromotionsPage />} />
            {/* ==================== */}
            {/* Protected Customer    */}
            {/* ==================== */}

            <Route
              element={<ProtectedRoute />}
            >
                 <Route path="/favorites" element={<Favorites />} />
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
<Route path="poster" element={<AdminPoster />} />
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
      </Suspense>
       <PromoPopup />
    </BrowserRouter>
  );
}

export default App;
