import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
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

const FEATURED_CATEGORIES = [
    { id: 1, name: "Giấy in - Giấy photo", desc: "Giấy A4, A3, giấy bìa màu", icon: "📄" },
    { id: 2, name: "Tập vở - Sổ tay", desc: "Vở học sinh, sổ da cao cấp", icon: "📓" },
    { id: 3, name: "Dụng cụ viết", desc: "Bút bi, bút gel, bút dạ quang", icon: "🖊️" },
    { id: 4, name: "File & Lưu trữ", desc: "Bìa còng, bìa lá, khay hồ sơ", icon: "📁" },
    { id: 5, name: "Thiết bị văn phòng", desc: "Máy tính, bấm kim, kẹp giấy", icon: "🖨️" },
];

function HomePage() {
    const productsState = useSelector((state) => state.products);
    const rawProducts = Array.isArray(productsState)
        ? productsState
        : productsState?.items || productsState?.list || productsState?.data || [];
    const featuredProducts = rawProducts.slice(0, 8);

    return (
        <>
            <TopBar />
            <Header />
            <Navbar />

            <main className="site-container home-main">
                <HeroBanner />

                {/* 1. Danh mục nổi bật */}
                <section className="home-section">
                    <div className="home-section-header">
                        <div>
                            <h2 className="home-section-title">Danh mục nổi bật</h2>
                            <p className="home-section-subtitle">
                                Đầy đủ văn phòng phẩm & dụng cụ học tập chính hãng
                            </p>
                        </div>
                        <Link to="/products" className="home-view-all">
                            Tất cả danh mục →
                        </Link>
                    </div>

                    <div className="home-category-grid">
                        {FEATURED_CATEGORIES.map((cat) => (
                            <Link
                                key={cat.id}
                                to={`/products?category=${cat.id}`}
                                className="home-category-card"
                            >
                                <span className="home-category-icon">{cat.icon}</span>
                                <h3>{cat.name}</h3>
                                <p>{cat.desc}</p>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 2. Sản phẩm nổi bật */}
                <section className="home-section">
                    <div className="home-section-header">
                        <div>
                            <h2 className="home-section-title">Sản phẩm nổi bật</h2>
                            <p className="home-section-subtitle">
                                Những mặt hàng được trường học và doanh nghiệp tin dùng
                            </p>
                        </div>
                        <Link to="/products" className="home-view-all">
                            Xem tất cả sản phẩm →
                        </Link>
                    </div>

                    {featuredProducts.length === 0 ? (
                        <div className="home-empty-box">
                            <p>Đang tải danh sách sản phẩm hoặc chưa bật server dữ liệu.</p>
                            <Link to="/products" className="home-btn-primary">
                                Đi tới trang cửa hàng
                            </Link>
                        </div>
                    ) : (
                        <div className="home-product-grid">
                            {featuredProducts.map((product) => (
                                <div key={product.id} className="home-product-card">
                                    <Link to={`/products/${product.id}`} className="home-product-img-wrap">
                                        <img
                                            src={product.image || product.img || "https://via.placeholder.com/300x300?text=VHD+Store"}
                                            alt={product.name}
                                            loading="lazy"
                                        />
                                    </Link>
                                    <div className="home-product-info">
                                        <Link to={`/products/${product.id}`} className="home-product-name">
                                            {product.name}
                                        </Link>
                                        <p className="home-product-price">
                                            {Number(product.price || 0).toLocaleString("vi-VN")} ₫
                                        </p>
                                        <Link to={`/products/${product.id}`} className="home-product-btn">
                                            Xem chi tiết
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* 3. Thanh cam kết dịch vụ */}
                <section className="home-trust-bar">
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🚚</span>
                        <div>
                            <h4>Giao hàng nhanh toàn quốc</h4>
                            <p>Miễn phí vận chuyển cho đơn từ 500.000₫</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">✅</span>
                        <div>
                            <h4>100% Hàng chính hãng</h4>
                            <p>Thiên Long, Hồng Hà, Double A, Deli...</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🏢</span>
                        <div>
                            <h4>Chiết khấu doanh nghiệp</h4>
                            <p>Xuất hóa đơn VAT & ưu đãi đơn số lượng lớn</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🔄</span>
                        <div>
                            <h4>Đổi trả linh hoạt 7 ngày</h4>
                            <p>Hỗ trợ đổi mới nếu sản phẩm lỗi từ NSX</p>
                        </div>
                    </div>
                </section>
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