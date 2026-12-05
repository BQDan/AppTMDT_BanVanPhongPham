import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { loadProducts } from "./store/productsSlice";
import { useCart } from "./hooks/useCart";
import { formatVND } from "./lib/format";
import { MAX_QTY } from "./lib/constants";
import Footer from "./components/layout/Footer";
import "./ProductDetail.css";

const categoryNames = {
    paper: "Giấy in - Giấy photo",
    notebook: "Tập vở - Sổ tay",
    pen: "Dụng cụ viết",
    file: "File & Lưu trữ",
    device: "Thiết bị văn phòng",
};

const extractQuickSpecs = (product) => {
    const text = product.description || "";
    const specs = [
        { label: "Mã sản phẩm", value: product.id },
        {
            label: "Danh mục",
            value: categoryNames[product.category] || "Văn phòng phẩm",
        },
    ];

    const brandMatch = text.match(
        /(?:Nhà sản xuất|Thương hiệu|Sản xuất tại|Đóng gói tại)\s*:\s*([^\n;]+)/i
    );
    if (brandMatch) {
        specs.push({ label: "Thương hiệu / NSX", value: brandMatch[1].trim() });
    }

    const unitMatch = text.match(/Đơn vị tính\s*:\s*([^\n;]+)/i);
    if (unitMatch) {
        specs.push({ label: "Đơn vị tính", value: unitMatch[1].trim() });
    }

    const sizeMatch = text.match(/(?:Kích thước|Quy cách|Khổ giấy)\s*:\s*([^\n;]+)/i);
    if (sizeMatch) {
        specs.push({ label: "Quy cách", value: sizeMatch[1].trim() });
    }

    const originMatch = text.match(/Xuất xứ\s*:\s*([^\n;]+)/i);
    if (originMatch) {
        specs.push({ label: "Xuất xứ", value: originMatch[1].trim() });
    }

    return specs;
};

const parseDescription = (description, productName) => {
    const rawLines = (description || "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

    if (rawLines.length === 0) return [];

    const normalizedTitle = (productName || "").toLowerCase().trim();
    const lines =
        rawLines[0].toLowerCase() === normalizedTitle
            ? rawLines.slice(1)
            : rawLines;

    return lines.map((line) => {
        const cleaned = line.replace(/^[–\-•▪]\s*/, "").trim();

        const isHeading =
            /^\d+\.\s+[A-ZÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ\s]{4,}$/.test(
                cleaned
            ) ||
            cleaned.startsWith("🔹") ||
            cleaned.endsWith(":") ||
            /^(Thông tin kỹ thuật|Thông số kỹ thuật|Những điểm nổi bật|Vì sao nên chọn|Lưu ý khi mua|Cách bảo quản|Ưu điểm|Chức năng|Bảo quản)/i.test(
                cleaned
            );

        if (isHeading) {
            return {
                type: "heading",
                text: cleaned.replace(/^🔹\s*/, ""),
            };
        }

        if (!line.startsWith("–") && !line.startsWith("-") && cleaned.length > 75) {
            return {
                type: "paragraph",
                text: cleaned,
            };
        }

        return {
            type: "bullet",
            text: cleaned.replace(/^\+\s*/, ""),
        };
    });
};

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { addItem, count, lines } = useCart();
    const { items: productsData, status: productsStatus, error: productsError } = useSelector((state) => state.products);

    const product = productsData.find((item) => item.id === id);

    const [selectedImage, setSelectedImage] = useState("");
    const [quantity, setQuantity] = useState(1);
    const [addedSuccess, setAddedSuccess] = useState(false);

    if (productsStatus === "loading" || productsStatus === "idle") {
        return <div className="vhd-store-app"><div className="container detail-not-found" role="status">Đang tải thông tin sản phẩm...</div><Footer /></div>;
    }

    if (productsStatus === "failed") {
        return (
            <div className="vhd-store-app">
                <div className="container detail-not-found" role="alert">
                    <h2>Không tải được sản phẩm</h2>
                    <p>{productsError}</p>
                    <button type="button" className="btn-back-store" onClick={() => dispatch(loadProducts())}>Thử tải lại</button>
                </div>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="vhd-store-app">
                <div className="container detail-not-found">
                    <h2>Không tìm thấy sản phẩm</h2>
                    <p>
                        Sản phẩm bạn đang tìm không tồn tại hoặc đã ngừng kinh
                        doanh.
                    </p>
                    <Link to="/products" className="btn-back-store">
                        ← Quay lại danh sách sản phẩm
                    </Link>
                </div>
                <Footer />
            </div>
        );
    }

    const gallery =
        Array.isArray(product.images) && product.images.length > 0
            ? product.images
            : [product.image];

    const activeImage = gallery.includes(selectedImage)
        ? selectedImage
        : gallery[0];

    const cartQty = lines.find((line) => line.id === product.id)?.qty || 0;
    const stockLimit =
        typeof product.stock === "number" ? product.stock : MAX_QTY;
    const maxCanAdd = Math.max(0, Math.min(stockLimit, MAX_QTY) - cartQty);
    const isOutOfStock = maxCanAdd <= 0;

    const quickSpecs = extractQuickSpecs(product);
    const descriptionBlocks = parseDescription(
        product.description,
        product.name
    );

    const relatedProducts = productsData.filter(
        (item) => item.category === product.category && item.id !== product.id
    ).slice(0, 4);

    const handleDecrease = () => {
        setQuantity((prev) => (prev > 1 ? prev - 1 : 1));
    };

    const handleIncrease = () => {
        setQuantity((prev) => (prev < maxCanAdd ? prev + 1 : maxCanAdd));
    };

    const handleAddToCart = () => {
        if (isOutOfStock) return;
        const qtyToAdd = Math.min(quantity, maxCanAdd);
        for (let i = 0; i < qtyToAdd; i += 1) {
            addItem(product.id);
        }
        setQuantity(1);
        setAddedSuccess(true);
        window.setTimeout(() => setAddedSuccess(false), 1500);
    };

    const handleBuyNow = () => {
        if (!isOutOfStock) {
            const qtyToAdd = Math.min(quantity, maxCanAdd);
            for (let i = 0; i < qtyToAdd; i += 1) {
                addItem(product.id);
            }
        }
        navigate("/cart");
    };

    return (
        <div className="vhd-store-app">
            <div className="top-bar">
                <div className="container top-bar-container">
                    <div className="top-left">
                        <span>Chào mừng bạn đến Website của VHD Store!</span>
                        <span className="sep">|</span>
                        <span>
                            Email:{" "}
                            <a href="mailto:dvkhatvhdstore.com.vn">
                                dvkhatvhdstore.com.vn
                            </a>
                        </span>
                    </div>
                    <div className="top-right">
                        <Link to="/login">Đăng nhập</Link>
                        <Link to="/register">Đăng ký</Link>
                        <a href="#contact">Liên hệ</a>
                    </div>
                </div>
            </div>

            <header className="main-header">
                <div className="container header-container">
                    <Link
                        to="/products"
                        className="logo-box"
                        aria-label="VHD Store"
                    >
                        <div className="logo-badge">VHD</div>
                        <span className="logo-text">STORE</span>
                    </Link>

                    <div className="detail-header-nav">
                        <Link to="/products" className="back-link">
                            ← Quay lại danh sách sản phẩm
                        </Link>
                    </div>

                    <div className="header-actions">
                        <div className="action-item hotline">
                            <span className="action-icon phone">📞</span>
                            <div className="action-info">
                                <span className="label">Gọi đặt hàng</span>
                                <span className="value">024.2246.2003</span>
                            </div>
                        </div>

                        <Link to="/cart" className="action-item cart">
                            <span className="action-icon shopping-cart">🛒</span>
                            <div className="action-info">
                                <span className="label">Giỏ hàng</span>
                                <span className="value-cart">
                                    ({count}) sản phẩm
                                </span>
                            </div>
                        </Link>
                    </div>
                </div>
            </header>

            <main className="container pd-main">
                {/* Thanh điều hướng Breadcrumb */}
                <nav className="pd-breadcrumb" aria-label="Đường dẫn">
                    <Link to="/products">Trang chủ</Link>
                    <span>›</span>
                    <Link to={`/products?category=${product.category}`}>
                        {categoryNames[product.category] || "Sản phẩm"}
                    </Link>
                    <span>›</span>
                    <span className="pd-current">{product.name}</span>
                </nav>

                {/* KHỐI 1: THÔNG TIN MUA HÀNG CHÍNH */}
                <section className="pd-hero-card">
                    <div className="pd-gallery-col">
                        <div className="pd-main-img-box">
                            <img
                                src={encodeURI(activeImage)}
                                alt={product.name}
                            />
                        </div>

                        {gallery.length > 1 && (
                            <div className="pd-thumbs">
                                {gallery.map((imgUrl, index) => (
                                    <button
                                        key={`${imgUrl}-${index}`}
                                        type="button"
                                        className={`pd-thumb-btn ${
                                            activeImage === imgUrl ? "active" : ""
                                        }`}
                                        onClick={() => setSelectedImage(imgUrl)}
                                    >
                                        <img
                                            src={encodeURI(imgUrl)}
                                            alt={`${product.name} ${index + 1}`}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="pd-buy-col">
                        <div className="pd-badges">
                            <span className="pd-sku">Mã SP: {product.id}</span>
                            <span
                                className={`pd-stock-badge ${
                                    isOutOfStock ? "out" : "in"
                                }`}
                            >
                                {isOutOfStock
                                    ? "Đã đạt giới hạn trong giỏ"
                                    : `${product.status || "Còn hàng"} (${stockLimit} sẵn có)`}
                            </span>
                        </div>

                        <h1 className="pd-title">{product.name}</h1>

                        <div className="pd-price-box">
                            <div className="pd-price-row">
                                <span className="pd-price">
                                    {formatVND(product.price)}
                                </span>
                                {product.oldPrice && (
                                    <span className="pd-old-price">
                                        {product.oldPrice}
                                    </span>
                                )}
                            </div>
                            <p className="pd-price-sub">
                                Giá đã bao gồm ưu đãi dành cho khách hàng văn phòng & doanh nghiệp
                            </p>
                        </div>

                        {/* Tóm tắt nhanh gọn 4-5 dòng */}
                        <div className="pd-quick-summary">
                            {quickSpecs.map((item, idx) => (
                                <div key={idx} className="pd-summary-item">
                                    <span className="pd-summary-label">
                                        {item.label}:
                                    </span>
                                    <span className="pd-summary-val">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Chọn số lượng */}
                        <div className="pd-qty-section">
                            <span className="pd-qty-label">Số lượng đặt mua:</span>
                            <div className="pd-qty-box">
                                <button
                                    type="button"
                                    onClick={handleDecrease}
                                    disabled={isOutOfStock || quantity <= 1}
                                >
                                    −
                                </button>
                                <span>{isOutOfStock ? 0 : quantity}</span>
                                <button
                                    type="button"
                                    onClick={handleIncrease}
                                    disabled={
                                        isOutOfStock || quantity >= maxCanAdd
                                    }
                                >
                                    +
                                </button>
                            </div>
                            {cartQty > 0 && (
                                <span className="pd-cart-note">
                                    (Bạn đang có {cartQty} sản phẩm này trong giỏ)
                                </span>
                            )}
                        </div>

                        {/* Nút hành động */}
                        <div className="pd-actions">
                            <button
                                type="button"
                                className="pd-btn-cart"
                                disabled={isOutOfStock}
                                onClick={handleAddToCart}
                            >
                                {addedSuccess
                                    ? "✓ Đã thêm vào giỏ hàng"
                                    : "🛒 Thêm vào giỏ hàng"}
                            </button>

                            <button
                                type="button"
                                className="pd-btn-buy"
                                disabled={isOutOfStock && cartQty === 0}
                                onClick={handleBuyNow}
                            >
                                Mua ngay
                            </button>
                        </div>

                        {/* Cam kết dịch vụ */}
                        <div className="pd-guarantees">
                            <div className="pd-guarantee-item">
                                <span>🚚</span>
                                <div>
                                    <strong>Giao nhanh trong ngày</strong>
                                    <p>Miễn phí nội thành đơn từ 500k</p>
                                </div>
                            </div>
                            <div className="pd-guarantee-item">
                                <span>🧾</span>
                                <div>
                                    <strong>Hóa đơn VAT đầy đủ</strong>
                                    <p>Hỗ trợ công nợ cho doanh nghiệp</p>
                                </div>
                            </div>
                            <div className="pd-guarantee-item">
                                <span>🔄</span>
                                <div>
                                    <strong>Đổi trả trong 7 ngày</strong>
                                    <p>Hoàn tiền 100% nếu lỗi nhà SX</p>
                                </div>
                            </div>
                            <div className="pd-guarantee-item">
                                <span>🛡️</span>
                                <div>
                                    <strong>Hàng chính hãng 100%</strong>
                                    <p>Đạt chuẩn an toàn văn phòng</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* KHỐI 2: MÔ TẢ CHI TIẾT & BẢNG THÔNG SỐ KỸ THUẬT */}
                <section className="pd-bottom-grid">
                    <div className="pd-description-card">
                        <div className="pd-card-header">
                            <h2>MÔ TẢ CHI TIẾT SẢN PHẨM</h2>
                        </div>
                        <div className="pd-card-body">
                            {descriptionBlocks.map((block, index) => {
                                if (block.type === "heading") {
                                    return (
                                        <h3
                                            key={index}
                                            className="pd-desc-heading"
                                        >
                                            {block.text}
                                        </h3>
                                    );
                                }
                                if (block.type === "paragraph") {
                                    return (
                                        <p
                                            key={index}
                                            className="pd-desc-para"
                                        >
                                            {block.text}
                                        </p>
                                    );
                                }
                                return (
                                    <div
                                        key={index}
                                        className="pd-desc-bullet"
                                    >
                                        <span className="pd-dot">•</span>
                                        <span>{block.text}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <aside className="pd-specs-card">
                        <div className="pd-card-header">
                            <h2>THÔNG SỐ KỸ THUẬT</h2>
                        </div>
                        <table className="pd-specs-table">
                            <tbody>
                            {quickSpecs.map((spec, idx) => (
                                <tr key={idx}>
                                    <th>{spec.label}</th>
                                    <td>{spec.value}</td>
                                </tr>
                            ))}
                            <tr>
                                <th>Tình trạng</th>
                                <td>{product.status || "Còn hàng"}</td>
                            </tr>
                            <tr>
                                <th>Bảo hành</th>
                                <td>Theo tiêu chuẩn nhà sản xuất</td>
                            </tr>
                            </tbody>
                        </table>
                    </aside>
                </section>

                {/* KHỐI 3: SẢN PHẨM CÙNG DANH MỤC */}
                {relatedProducts.length > 0 && (
                    <section className="pd-related-section">
                        <div className="pd-related-header">
                            <h2>SẢN PHẨM CÙNG DANH MỤC</h2>
                            <Link
                                to={`/products?category=${product.category}`}
                                className="pd-see-all"
                            >
                                Xem tất cả ›
                            </Link>
                        </div>

                        <div className="pd-related-grid">
                            {relatedProducts.map((item) => (
                                <Link
                                    key={item.id}
                                    to={`/products/${item.id}`}
                                    className="pd-related-card"
                                    onClick={() => {
                                        setSelectedImage("");
                                        setQuantity(1);
                                        window.scrollTo({
                                            top: 0,
                                            behavior: "smooth",
                                        });
                                    }}
                                >
                                    <div className="pd-related-img">
                                        <img
                                            src={encodeURI(item.image)}
                                            alt={item.name}
                                        />
                                    </div>
                                    <div className="pd-related-info">
                                        <h3>{item.name}</h3>
                                        <span className="pd-related-price">
                                            {formatVND(item.price)}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
}
