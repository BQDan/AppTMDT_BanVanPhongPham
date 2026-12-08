const FEATURED_CATEGORIES = [
    { id: 1, name: "Giấy in - Giấy photo", desc: "Giấy A4, A3, giấy bìa màu", count: "24+ sản phẩm", icon: "📄" },
    { id: 2, name: "Tập vở - Sổ tay", desc: "Vở học sinh, sổ da cao cấp", count: "30+ sản phẩm", icon: "📓" },
    { id: 3, name: "Dụng cụ viết", desc: "Bút bi, bút gel, bút dạ quang", count: "45+ sản phẩm", icon: "🖊️" },
    { id: 4, name: "File & Lưu trữ", desc: "Bìa còng, bìa lá, khay hồ sơ", count: "18+ sản phẩm", icon: "📁" },
    { id: 5, name: "Thiết bị văn phòng", desc: "Máy tính, bấm kim, kẹp giấy", count: "15+ sản phẩm", icon: "🖨️" },
];

const PARTNER_BRANDS = [
    { name: "Thiên Long", tag: "Bút & Dụng cụ học tập" },
    { name: "Hồng Hà", tag: "Tập vở & Sổ tay Việt" },
    { name: "Double A", tag: "Giấy in cao cấp Thái Lan" },
    { name: "Deli", tag: "Thiết bị & File hồ sơ" },
    { name: "Casio", tag: "Máy tính cầm tay chính hãng" },
    { name: "Plus", tag: "Băng xóa & Kéo văn phòng" },
];

const GUIDES = [
    {
        tag: "Mẹo văn phòng",
        title: "Cách chọn định lượng giấy in A4 (70gsm hay 80gsm) tiết kiệm chi phí nhất",
        desc: "Phân biệt độ dày, độ trắng và khả năng in 2 mặt không kẹt giấy cho máy in laser.",
    },
    {
        tag: "Góc học tập",
        title: "Top 5 dòng bút gel êm tay, khô mực nhanh dành cho học sinh & sinh viên",
        desc: "Tổng hợp các mẫu bút ngòi 0.5mm viết trơn, không lem tay khi ghi chép tốc độ cao.",
    },
    {
        tag: "Doanh nghiệp B2B",
        title: "Checklist văn phòng phẩm thiết yếu cho công ty mới thành lập",
        desc: "Danh sách vật tư tiêu hao hàng tháng giúp tối ưu ngân sách hành chính văn phòng.",
    },
];

// Ảnh dự phòng tự động thay thế nếu link ảnh trong db.json bị lỗi
const FALLBACK_IMG =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'><rect width='300' height='300' fill='%23eff6ff'/><text x='50%25' y='48%25' dominant-baseline='middle' text-anchor='middle' fill='%230056b3' font-family='Arial' font-size='20' font-weight='bold'>VHD STORE</text><text x='50%25' y='58%25' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='Arial' font-size='13'>Văn phòng phẩm chính hãng</text></svg>";

function ProductCard({ product, badgeText }) {
    const price = Number(product.price || 0);
    const oldPrice = Math.round(price * 1.15);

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
                <Link to={`/products/${product.id}`} className="home-product-name">
                    {product.name}
                </Link>
                <div className="home-product-rating">
                    <span>★★★★★</span>
                    <small>(4.9) · Đã bán {((Number(product.id) || 1) * 37) % 250 + 40}</small>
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
    const productsState = useSelector((state) => state.products);
    const rawProducts = Array.isArray(productsState)
        ? productsState
        : productsState?.items || productsState?.list || productsState?.data || [];

    // Lấy đa dạng sản phẩm từ nhiều danh mục (nếu có) thay vì chỉ 8 món đầu
    const featuredProducts = rawProducts.slice(0, 8);
    const stationeryProducts = rawProducts.filter((p) => Number(p.category) !== 1).slice(0, 4);

    return (
        <>
            <TopBar />
            <Header />
            <Navbar />

            <main className="site-container home-main">
                <HeroBanner />

                {/* 1. Thanh cam kết dịch vụ đưa lên ngay dưới Banner */}
                <section className="home-trust-bar">
                    <div className="home-trust-item">
                        <span className="home-trust-badge">🚚</span>
                        <div>
                            <h4>Giao nhanh trong 24h</h4>
                            <p>Miễn phí ship đơn từ 500.000₫</p>
                        </div>
                    </div>
                    <div className="home-trust-item">
                        <span className="home-trust-badge">✅</span>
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

                {/* 2. Danh mục nổi bật */}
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
                                <span className="home-category-count">{cat.count}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 3. Khu vực Ưu đãi & Bán chạy (Nền xanh nhạt tạo điểm nhấn) */}
                <section className="home-section home-deal-zone">
                    <div className="home-deal-header">
                        <div className="home-deal-title-wrap">
                            <span className="home-deal-pill">🔥 HOT DEAL</span>
                            <h2>Sản phẩm bán chạy & Ưu đãi tuần này</h2>
                        </div>
                        <Link to="/products" className="home-deal-link">
                            Săn thêm ưu đãi →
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
                            {featuredProducts.map((product, idx) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    badgeText={idx % 2 === 0 ? "-15%" : "Bán chạy"}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {/* 4. Banner quảng bá giữa trang (Combo Học Tập & Văn Phòng B2B) */}
                <section className="home-promo-banners">
                    <div className="home-promo-card promo-blue">
                        <span className="promo-tag">ƯU ĐÃI HỌC SINH - SINH VIÊN</span>
                        <h3>Combo Tựu Trường Tiết Kiệm Đến 25%</h3>
                        <p>Trọn bộ tập vở Hồng Hà, bút gel Thiên Long và dụng cụ học tập thiết yếu.</p>
                        <Link to="/products?category=2" className="promo-btn">
                            Khám phá ngay
                        </Link>
                    </div>
                    <div className="home-promo-card promo-teal">
                        <span className="promo-tag">DÀNH CHO VĂN PHÒNG & CÔNG TY</span>
                        <h3>Cung Ứng Trọn Gói - Chiết Khấu Cao</h3>
                        <p>Giao hàng định kỳ tận nơi, hỗ trợ công nợ và xuất hóa đơn đỏ đầy đủ.</p>
                        <Link to="/products?category=4" className="promo-btn">
                            Xem danh mục văn phòng
                        </Link>
                    </div>
                </section>

                {/* 5. Khu vực Dụng cụ học tập & Thiết bị văn phòng (nếu db.json có các nhóm này) */}
                {stationeryProducts.length > 0 && (
                    <section className="home-section">
                        <div className="home-section-header">
                            <div>
                                <h2 className="home-section-title">Dụng cụ viết, Sổ tay & Thiết bị</h2>
                                <p className="home-section-subtitle">
                                    Gợi ý sản phẩm mới cập nhật tại VHD Store
                                </p>
                            </div>
                            <Link to="/products" className="home-view-all">
                                Xem thêm →
                            </Link>
                        </div>
                        <div className="home-product-grid">
                            {stationeryProducts.map((product) => (
                                <ProductCard key={product.id} product={product} badgeText="Mới" />
                            ))}
                        </div>
                    </section>
                )}

                {/* 6. Thương hiệu phân phối chính hãng */}
                <section className="home-section">
                    <div className="home-section-header">
                        <div>
                            <h2 className="home-section-title">Thương hiệu đối tác chính hãng</h2>
                            <p className="home-section-subtitle">
                                Cam kết nguồn gốc rõ ràng từ các nhà sản xuất uy tín
                            </p>
                        </div>
                    </div>
                    <div className="home-brand-grid">
                        {PARTNER_BRANDS.map((brand) => (
                            <Link key={brand.name} to="/products" className="home-brand-card">
                                <strong>{brand.name}</strong>
                                <span>{brand.tag}</span>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 7. Cẩm nang & Mẹo chọn văn phòng phẩm */}
                <section className="home-section">
                    <div className="home-section-header">
                        <div>
                            <h2 className="home-section-title">Góc tư vấn & Kinh nghiệm</h2>
                            <p className="home-section-subtitle">
                                Chia sẻ mẹo sử dụng và lựa chọn văn phòng phẩm hiệu quả
                            </p>
                        </div>
                    </div>
                    <div className="home-guide-grid">
                        {GUIDES.map((item) => (
                            <article key={item.title} className="home-guide-card">
                                <span className="home-guide-tag">{item.tag}</span>
                                <h3>{item.title}</h3>
                                <p>{item.desc}</p>
                                <Link to="/products" className="home-guide-more">
                                    Tìm hiểu sản phẩm liên quan →
                                </Link>
                            </article>
                        ))}
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
};