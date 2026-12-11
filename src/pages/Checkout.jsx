import { useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { useOrders } from "../hooks/useOrders";
import { PAYMENTS, shippingFor } from "../lib/constants";
import { formatVND } from "../lib/format";
import "../css/cart.css";
import '../css/account.css';
import { loadProducts } from "../store/productsSlice";

export default function Checkout() {
    const { user } = useAuth();
    const { lines, subtotal } = useCart();
    const { placeOrder, lastShipping, placementError } = useOrders();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { status: productsStatus, error: productsError } = useSelector((state) => state.products);

    const [form, setForm] = useState({
        fullName: user?.name || "",
        phone: user?.phone || lastShipping?.phone || "",
        email: user?.email || "",
        address: user?.address || lastShipping?.address || "",
        city: user?.city || lastShipping?.city || "",
        note: "",
        payment: "cod",
    });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const submitLock = useRef(false);
    // vì sau khi đặt xong thì giỏ sẽ bị xoá
    // ngăn tự chuyển trang về cart trước khi qua order-done
    const [placed, setPlaced] = useState(false);

    if (productsStatus === 'idle' || productsStatus === 'loading') {
        return <section className="cart-empty" role="status">Đang tải dữ liệu sản phẩm...</section>;
    }

    if (productsStatus === 'failed') {
        return (
            <section className="cart-empty" role="alert">
                <h1>Không thể tải sản phẩm để đặt hàng</h1>
                <p>{productsError}</p>
                <button type="button" className="btn-continue-shopping" onClick={() => dispatch(loadProducts())}>Thử tải lại</button>
            </section>
        );
    }

    if (!lines.length && !placed) {
        return <Navigate to="/cart" replace />;
    }

    const shipping = shippingFor(subtotal);

    const onChange = (event) => {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));

        setErrors((currentErrors) => ({
            ...currentErrors,
            [name]: "",
            _: "",
        }));
    };

    const onSubmit = async (event) => {
        event.preventDefault();
        if (submitLock.current || submitting || placed) return;
        submitLock.current = true;
        setSubmitting(true);

        try {
            const order = await placeOrder(form);
            setPlaced(true);
            navigate(`/order-done/${order.id}`, { replace: true });
        } catch (failure) {
            setSubmitting(false);
            setErrors(failure && typeof failure === "object" ? failure : { _: String(failure) });
            requestAnimationFrame(() => 
                document.querySelector('.alert-error, .field-error')
                    ?.scrollIntoView({ block: 'center', behavior:'smooth' })
            );
        } finally {
            submitLock.current = false;
            setSubmitting(false);
        }
    };

    const showError = (field) =>
        errors[field] ? (
            <span className="field-error" role="alert">
                {errors[field]}
            </span>
        ) : null;

    return (
        <section className="cart-page">
            {(errors._ || placementError) && (
                <div className="alert alert-error" role="alert">
                    {errors._ || placementError}
                </div>
            )}

            <form className="cart-layout" onSubmit={onSubmit} noValidate>
                <div className="form-card">
                    <h2>Thông tin giao hàng</h2>

                    <div className="form-grid">
                        <div>
                            <label htmlFor="fullName">Họ và tên</label>
                            <input
                                id="fullName"
                                name="fullName"
                                value={form.fullName}
                                onChange={onChange}
                                maxLength={60}
                                autoComplete="name"
                            />
                            {showError("fullName")}
                        </div>

                        <div>
                            <label htmlFor="phone">Số điện thoại</label>
                            <input
                                id="phone"
                                name="phone"
                                type="tel"
                                value={form.phone}
                                onChange={onChange}
                                maxLength={15}
                                autoComplete="tel"
                            />
                            {showError("phone")}
                        </div>

                        <div className="full">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={onChange}
                                maxLength={120}
                                autoComplete="email"
                            />
                            {showError("email")}
                        </div>

                        <div className="full">
                            <label htmlFor="address">Địa chỉ nhận hàng</label>
                            <input
                                id="address"
                                name="address"
                                value={form.address}
                                onChange={onChange}
                                maxLength={200}
                                placeholder="Số nhà, đường, phường/xã"
                                autoComplete="street-address"
                            />
                            {showError("address")}
                        </div>

                        <div className="full">
                            <label htmlFor="city">Tỉnh / Thành phố</label>
                            <input
                                id="city"
                                name="city"
                                value={form.city}
                                onChange={onChange}
                                maxLength={60}
                                autoComplete="address-level1"
                            />
                            {showError("city")}
                        </div>

                        <div className="full">
                            <label htmlFor="note">Ghi chú</label>
                            <textarea
                                id="note"
                                name="note"
                                value={form.note}
                                onChange={onChange}
                                rows={4}
                                maxLength={300}
                                placeholder="Ghi chú cho giao hàng..."
                            />
                        </div>
                    </div>

                    <h2>Phương thức thanh toán</h2>

                    <div className="pay-options">
                        {Object.entries(PAYMENTS).map(([key, label]) => (
                            <label
                                key={key}
                                className={
                                    "pay-opt" +
                                    (form.payment === key ? " active" : "")
                                }
                            >
                                <input
                                    type="radio"
                                    name="payment"
                                    value={key}
                                    checked={form.payment === key}
                                    onChange={onChange}
                                />
                                {label}
                            </label>
                        ))}
                    </div>

                    {showError("payment")}
                </div>

                <aside className="summary">
                    <h2>Đơn hàng ({lines.length})</h2>

                    <ul className="mini-list">
                        {lines.map((line) => (
                            <li key={line.id}>
                                <span>
                                    {line.name} <b>× {line.qty}</b>
                                </span>
                                <span>{formatVND(line.lineTotal)}</span>
                            </li>
                        ))}
                    </ul>

                    <dl>
                        <div>
                            <dt>Tạm tính</dt>
                            <dd>{formatVND(subtotal)}</dd>
                        </div>

                        <div>
                            <dt>Phí vận chuyển</dt>
                            <dd>
                                {shipping
                                    ? formatVND(shipping)
                                    : "Miễn phí"}
                            </dd>
                        </div>

                        <div className="sum-total">
                            <dt>Tổng cộng</dt>
                            <dd>{formatVND(subtotal + shipping)}</dd>
                        </div>
                    </dl>

                    <div className="checkout-actions">
                        <button
                            type="submit"
                            className="btn-order-primary"
                            disabled={submitting}
                        >
                            {submitting ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
                        </button>

                        <button type="button" className="btn-order-secondary" onClick={() => navigate("/cart")}>
                            Quay lại giỏ hàng
                        </button>
                    </div>
                </aside>
            </form>
        </section>
    );
}
