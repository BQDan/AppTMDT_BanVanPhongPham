import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../hooks/useCart";
import { useOrders } from "../hooks/useOrders";
import { ORDER_STATUS, PAYMENTS } from "../lib/constants";
import { formatVND } from "../lib/format";
import "../css/cart.css";
import "../css/account.css";

export default function Orders() {
    const { orders, cancelOrder } = useOrders();
    const { addItem } = useCart();
    const navigate = useNavigate();

    const [cancelError, setCancelError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    const handleCancel = async (id) => {
        if (!window.confirm("Hủy đơn hàng này?")) return;

        setCancelError("");
        setCancellingId(id);

        const result = await cancelOrder(id);

        setCancellingId(null);
        if (!result.ok) setCancelError(result.error);
    };

    const handleReorder = (order) => {
        const results = order.items.map((item) =>
            addItem(item.id, item.qty)
        );

        if (!results.some(Boolean)) {
            window.alert("Các sản phẩm trong đơn này hiện không còn hàng.");
            return;
        }

        window.alert(
            "Đã thêm các sản phẩm còn hàng vào giỏ. Hãy kiểm tra số lượng trước khi thanh toán."
        );

        navigate("/cart");
    };

    if (!orders.length) {
        return (
            <section className="cart-empty">
                <h1>Bạn chưa có đơn hàng nào</h1>
                <Link to="/products" className="btn btn-primary">
                    Hãy mua hàng ngay
                </Link>
            </section>
        );
    }

    return (
        <section className="cart-page">
            <h1>Đơn hàng của tôi</h1>

            {cancelError && <p role="alert">{cancelError}</p>}

            {orders.map((o) => (
                <article className="order-card" key={o.id}>
                    <header>
                        <div>
                            <strong>{o.id}</strong>
                            <small>
                                {new Date(o.createdAt).toLocaleString("vi-VN")}
                            </small>
                        </div>

                        <span className={`status st-${o.status}`}>
                            {ORDER_STATUS[o.status]}
                        </span>
                    </header>

                    <ul className="mini-list">
                        {o.items.map((item) => (
                            <li key={item.id}>
                                <span>
                                    {item.name} <b>× {item.qty}</b>
                                </span>
                                <span>
                                    {formatVND(item.price * item.qty)}
                                </span>
                            </li>
                        ))}
                    </ul>

                    <footer>
                        <span>
                            Người nhận: {o.info.fullName} - {o.info.phone}
                            <br />
                            {PAYMENTS[o.info.payment]} - Giao tới:{" "}
                            {o.info.address}, {o.info.city}
                        </span>
                        <strong>{formatVND(o.total)}</strong>
                    </footer>

                    {o.status === "pending" && (
                        <button
                            type="button"
                            className="btn-cancel-order"
                            disabled={cancellingId === o.id}
                            onClick={() => handleCancel(o.id)}
                        >
                            {cancellingId === o.id
                                ? "Đang cập nhật..."
                                : "Hủy đơn"}
                        </button>
                    )}

                    <button
                        type="button"
                        className="btn-order-primary"
                        onClick={() => handleReorder(o)}
                    >
                        Mua lại đơn hàng
                    </button>
                </article>
            ))}
        </section>
    );
}