import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import TopBar from "../components/layout/TopBar";
import Header from "../components/layout/Header";
import Navbar from "../components/layout/Navbar";
import HeroBanner from "../components/home/HeroBanner";
import Footer from "../components/layout/Footer";
import "../components/home/Home.css";

const FEATURED_CATEGORIES = [
    { id: "paper", name: "Giấy in - Giấy photo", desc: "Giấy A4, A3, giấy bìa màu", icon: "📄" },
    { id: "notebook", name: "Tập vở - Sổ tay", desc: "Vở học sinh, sổ da cao cấp", icon: "📓" },
    { id: "pen", name: "Dụng cụ viết", desc: "Bút bi, bút gel, bút dạ quang", icon: "🖊️" },
    { id: "file", name: "File & Lưu trữ", desc: "Bìa còng, bìa lá, khay hồ sơ", icon: "📁" },
    { id: "device", name: "Thiết bị văn phòng", desc: "Máy tính, bấm kim, kẹp giấy", icon: "🖨️" },
];

const PARTNER_BRANDS = [
    { name: "THIÊN LONG", query: "Thiên Long", sub: "Bút & Học cụ số 1 VN" },
    { name: "HỒNG HÀ", query: "Hồng Hà", sub: "Văn phòng phẩm truyền thống" },
    { name: "DOUBLE A", query: "Double A", sub: "Giấy in cao cấp Thái Lan" },
    { name: "DELI", query: "Deli", sub: "Thiết bị văn phòng hiện đại" },
    { name: "CASIO", query: "Casio", sub: "Máy tính cầm tay chính hãng" },
    { name: "PLUS", query: "Plus", sub: "Dụng cụ lưu trữ Nhật Bản" },
];

const GUIDES = [
    {
        tag: "Mẹo văn phòng",
        readTime: "3 phút đọc",
        title: "Nên chọn giấy in A4 định lượng 70gsm hay 80gsm để in 2 mặt không kẹt giấy?",
        desc: "So sánh độ dày, độ trắng và chi phí thực tế cho máy in laser văn phòng.",
        link: "/products?category=paper&search=A4",
    },
    {
        tag: "Góc học tập",
        readTime: "4 phút đọc",
        title: "Top 5 dòng bút gel êm tay, khô mực nhanh dành cho học sinh & sinh viên",
        desc: "Tổng hợp các mẫu bút ngòi 0.5mm viết trơn, không lem tay khi ghi chép nhanh.",
        link: "/products?category=pen",
    },
    {
        tag: "Doanh nghiệp B2B",
        readTime: "5 phút đọc",
        title: "Checklist văn phòng phẩm thiết yếu cần đặt định kỳ cho công ty vừa và nhỏ",
        desc: "Danh sách vật tư tiêu hao giúp bộ phận hành chính tối ưu đến 20% ngân sách.",
        link: "/products?category=file",
    },
];

const FALLBACK_IMG =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'><rect width='300' height='300' fill='%23f1f5f9'/><rect x='24' y='24' width='252' height='252' rx='16' fill='%23ffffff' stroke='%23cbd5e1' stroke-width='2'/><text x='50%25' y='46%25' dominant-baseline='middle' text-anchor='middle' fill='%230056b3' font-family='Arial' font-size='22' font-weight='bold'>VHD STORE</text><text x='50%25' y='57%25' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='Arial' font-size='13'>Văn phòng phẩm chính hãng</text></svg>";

function getDiverseProducts(list, limit = 8) {
    if (!Array.isArray(list) || list.length === 0) return [];
    const groups = {};
    list.forEach((item) => {
        const key = item.category || "other";
        if (!groups[key]) groups[key] = [];
        groups[key].push(item);
    });

    const buckets = Object.values(groups);
    const result = [];
    let index = 0;

    while (result.length < limit) {
        let added = false;
        for (const bucket of buckets) {
            if (index < bucket.length && result.length < limit) {
                result.push(bucket[index]);
                added = true;
            }
        }
        if (!added) break;
        index++;
    }
    return result;
}

function ProductCard({ product, badgeText }) {
    const price = Number(product.price || 0);
    const oldPrice = Math.round(price * 1.18);
    const soldCount = ((String(product.id || "1").charCodeAt(0) * 19) % 240) + 45;

    return (
        <div className="home-product-card">
            {badgeText && <span className="home-product-badge">{badgeText}</span>}
            <Link to={`/products/${product.id}`} className="home-product-img-wrap">
                <img
                    src={product.image || product.img || FALLBACK_IMG}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_IMG;
                    }}
                />
            </Link>
            <div className="home-product-info">
                <span className="home-product-brand">{product.brand || "VHD Official"}</span>
                <Link to={`/products/${product.id}`} className="home-product-name" title={product.name}>
                    {product.name}
                </Link>
                <div className="home-product-rating">
                    <span className="stars">★★★★★</span>
                    <small>4.9 · Đã bán {soldCount}</small>
                </div>
                <div className="home-product-price-row">
                    <span className="home-product-price">{price.toLocaleString("vi-VN")} ₫</span>
                    <span className="home-product-old-price">{oldPrice.toLocaleString("vi-VN")} ₫</span>
                </div>
                <Link to={`/products/${product.id}`} className="home-product-btn">
                    Xem chi tiết
                </Link>
            </div>
        </div>
    );
}

function HomePage() {
    const [activeTab, setActiveTab] = useState("all");
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    const productsState = useSelector((state) => state.products);
    const rawProducts = Array.isArray(productsState)
        ? productsState
        : productsState?.items || productsState?.list || productsState?.data || [];

    // Đếm đúng số lượng sản phẩm thực tế theo từng danh mục trong db.json
    const getCategoryCount = (catId) =>
        rawProducts.filter((p) => p.category === catId).length;

    // Lọc đúng theo product.category ("paper", "notebook", "pen", "file", "device")
    const filteredProducts =
        activeTab === "all"
            ? getDiverseProducts(rawProducts, 8)
            : rawProducts.filter((p) => p.category === activeTab).slice(0, 8);

    const newArrivals = rawProducts.slice(-4).reverse();

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (email.trim()) {
            setSubscribed(true);
            setEmail("");
        }
    };

    return (
        <>
            <TopBar />
            <Header />
            <Navbar />

            <main className="site-container home-main">
                {/* 1. Khu vực Hero 2 cột */}
                <section className="home-hero-grid">
                    <div className="home-hero-main">
                        <HeroBanner />
                    </div>
                    <div className="home-hero-side">
                        <Link to="/products?category=notebook" className="hero-side-card side-blue">
                            <span className="side-badge">BACK TO SCHOOL</span>
                            <h3>Combo Học Tập Giảm Đến 25%</h3>
                            <p>Tập vở Hồng Hà, bút gel Thiên Long chính hãng</p>
                            <span className="side-cta">Mua ngay →</span>
                        </Link>
                        <Link to="/products?category=paper" className="hero-side-card side-navy">
                            <span className="side-badge">DOANH NGHIỆP B2B</span>
                            <h3>Chiết Khấu Sỉ & Xuất Hóa Đơn VAT</h3>
                            <p>Giao hỏa tốc 2h nội thành cho đơn văn phòng</p>
                            <span className="side-cta">Xem danh mục →</span>
                        </Link>
                    </div>
                </section>

                {/* 2. Thanh cam kết dịch vụ */}
                <section className="home-trust-bar">
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🚚</span>
                        <div>
                            <h4>Giao nhanh trong 24h</h4>
                            <p>Miễn phí ship đơn từ 500.000₫</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🛡️</span>
                        <div>
                            <h4>100% Hàng chính hãng</h4>
                            <p>Thiên Long, Hồng Hà, Double A, Deli</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🧾</span>
                        <div>
                            <h4>Chiết khấu doanh nghiệp</h4>
                            <p>Xuất hóa đơn VAT & giá sỉ tận gốc</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🔄</span>
                        <div>
                            <h4>Đổi trả linh hoạt 7 ngày</h4>
                            <p>Đổi mới miễn phí nếu lỗi NSX</p>
                        </div>
                    </div>
                </section>

                {/* 3. Danh mục nổi bật */}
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
                                <span className="home-category-count">
                                    {getCategoryCount(cat.id)} sản phẩm
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 4. Khu vực Hot Deal & Sản phẩm nổi bật có Tab lọc nhanh */}
                <section className="home-section home-deal-zone">
                    <div className="home-deal-top">
                        <div className="home-deal-title-wrap">
                            <span className="home-deal-pill">🔥 HOT DEAL</span>
                            <h2>Sản phẩm nổi bật tuần này</h2>
                        </div>
                        <div className="home-filter-tabs">
                            <button
                                type="button"
                                className={activeTab === "all" ? "active" : ""}
                                onClick={() => setActiveTab("all")}
                            >
                                Tất cả
                            </button>
                            {FEATURED_CATEGORIES.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    className={activeTab === cat.id ? "active" : ""}
                                    onClick={() => setActiveTab(cat.id)}
                                >
                                    {cat.name.split(" - ")[0]}
                                </button>
                            ))}
                        </div>
                    </div>

                    {filteredProducts.length === 0 ? (
                        <div className="home-empty-box">
                            <p>Đang tải danh sách sản phẩm trong mục này...</p>
                            <Link to="/products" className="home-btn-primary">
                                Đi tới trang cửa hàng
                            </Link>
                        </div>
                    ) : (
                        <div className="home-product-grid">
                            {filteredProducts.map((product, idx) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    badgeText={idx % 2 === 0 ? "-15%" : "Bán chạy"}
                                />
                            ))}
                        </div>
                    )}

                    <div className="home-deal-footer">
                        <Link
                            to={activeTab === "all" ? "/products" : `/products?category=${activeTab}`}
                            className="home-outline-cta"
                        >
                            {activeTab === "all"
                                ? `Xem toàn bộ ${rawProducts.length} sản phẩm →`
                                : `Xem tất cả ${getCategoryCount(activeTab)} sản phẩm mục này →`}
                        </Link>
                    </div>
                </section>

                {/* 5. Sản phẩm mới cập nhật */}
                {newArrivals.length > 0 && (
                    <section className="home-section">
                        <div className="home-section-header">
                            <div>
                                <h2 className="home-section-title">Hàng mới về kho</h2>
                                <p className="home-section-subtitle">
                                    Các mẫu văn phòng phẩm vừa được bổ sung tại VHD Store
                                </p>
                            </div>
                            <Link to="/products" className="home-view-all">
                                Xem thêm →
                            </Link>
                        </div>
                        <div className="home-product-grid">
                            {newArrivals.map((product) => (
                                <ProductCard key={product.id} product={product} badgeText="Mới" />
                            ))}
                        </div>
                    </section>
                )}

                {/* 6. Thương hiệu đối tác */}
                <section className="home-section">
                    <div className="home-section-header">
                        <div>
                            <h2 className="home-section-title">Thương hiệu đối tác chính hãng</h2>
                            <p className="home-section-subtitle">
                                Phân phối trực tiếp từ các nhãn hàng uy tín trong và ngoài nước
                            </p>
                        </div>
                    </div>
                    <div className="home-brand-grid">
                        {PARTNER_BRANDS.map((brand) => (
                            <Link
                                key={brand.name}
                                to={`/products?search=${encodeURIComponent(brand.query)}`}
                                className="home-brand-card"
                            >
                                <strong>{brand.name}</strong>
                                <span>{brand.sub}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 7. Góc tư vấn & Cẩm nang */}
                <section className="home-section">
                    <div className="home-section-header">
                        <div>
                            <h2 className="home-section-title">Góc tư vấn & Kinh nghiệm</h2>
                            <p className="home-section-subtitle">
                                Mẹo hay giúp tối ưu chi phí học tập và vận hành văn phòng
                            </p>
                        </div>
                    </div>
                    <div className="home-guide-grid">
                        {GUIDES.map((item) => (
                            <article key={item.title} className="home-guide-card">
                                <div className="home-guide-meta">
                                    <span className="home-guide-tag">{item.tag}</span>
                                    <span className="home-guide-time">{item.readTime}</span>
                                </div>
                                <h3>{item.title}</h3>
                                <p>{item.desc}</p>
                                <Link to={item.link} className="home-guide-more">
                                    Khám phá sản phẩm liên quan →
                                </Link>
                            </article>
                        ))}
                    </div>
                </section>

                {/* 8. Khung đăng ký nhận ưu đãi */}
                <section className="home-newsletter">
                    <div className="newsletter-content">
                        <span className="newsletter-badge">🎁 VOUCHER THÀNH VIÊN MỚI</span>
                        <h3>Nhận ngay mã giảm 30.000₫ cho đơn hàng đầu tiên</h3>
                        <p>Đăng ký email để nhận báo giá sỉ doanh nghiệp và thông báo khuyến mãi hàng tuần.</p>
                    </div>
                    {subscribed ? (
                        <div className="newsletter-success">
                            ✅ Đăng ký thành công! Mã ưu đãi của bạn là: <strong>VHDNEW30</strong>
                        </div>
                    ) : (
                        <form className="newsletter-form" onSubmit={handleSubscribe}>
                            <input
                                type="email"
                                required
                                placeholder="Nhập địa chỉ email của bạn..."
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <button type="submit">Nhận mã ngay</button>
                        </form>
                    )}
                </section>
            </main>

            <Footer />
        </>
    );
}

export default HomePage;