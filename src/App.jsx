import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import TopBar from "./components/layout/TopBar";
import Header from "./components/layout/Header";
import Navbar from "./components/layout/Navbar";
import HeroBanner from "./components/home/HeroBanner";
import Footer from "./components/layout/Footer";
import MainLayout from "./components/layout/MainLayout.jsx";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Order from "./pages/Order.jsx";
import OrderDone from "./pages/OrderDone.jsx";
import NotFound from "./pages/NotFound.jsx";

import Products from "./products.jsx";
import ProductDetail from "./ProductDetail";
import { RequiredAuth } from "./routes/Custom.jsx";
import { useAuth } from "./hooks/useAuth";
import { loadProducts } from "./store/productsSlice";

import "./components/layout/Layout.css";
import "./components/home/Home.css";
import "./Auth.css";
import "./css/catalog-session.css";

function HomePage() {
    return (
        <>
            <TopBar />
            <Header />
            <Navbar />

            <main className="site-container">
                <HeroBanner />
                <h1>Chào mừng đến với VHD Store</h1>
                <p>Cửa hàng văn phòng phẩm của chúng tôi</p>
            </main>

            <Footer />
        </>
    );
}

function AccountAwareProducts() {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <div
            className={
                isAuthenticated
                    ? "catalog-session is-authenticated"
                    : "catalog-session"
            }
        >
            <TopBar />
            <Header />
            <Navbar />

            {isAuthenticated && user && (
                <div className="catalog-account-bar" role="status">
                    <span>
                        Đang đăng nhập: <strong>{user.name}</strong> (
                        {user.email})
                    </span>
                    <div>
                        <Link to="/account/orders">Đơn hàng của tôi</Link>
                        <button
                            type="button"
                            onClick={() => {
                                logout();
                                navigate("/login");
                            }}
                        >
                            Đăng xuất
                        </button>
                    </div>
                </div>
            )}

            <Products />
            <Footer />
        </div>
    );
}

function App() {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(loadProducts());
    }, [dispatch]);

    return (
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/products" element={<AccountAwareProducts />} />
            <Route path="/products/:id" element={<ProductDetail />} />

            <Route element={<MainLayout />}>
                <Route path="/cart" element={<Cart />} />

                <Route element={<RequiredAuth />}>
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/account/orders" element={<Order />} />
                    <Route path="/order-done/:id" element={<OrderDone />} />
                </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default App;