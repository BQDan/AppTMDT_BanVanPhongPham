import { useState } from "react";
import { useOrders } from "../hooks/useOrders";
import { ORDER_STATUS, PAYMENTS } from '../lib/constants';
import { formatVND } from '../lib/format';
import '../css/cart.css';
import '../css/account.css';
import { Link } from "react-router-dom";

export default function Orders()
{
    const {orders, cancelOrder} = useOrders();
    const [cancelError, setCancelError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    const handleCancel = async (id) => {
        if (!window.confirm("Huỷ đơn hàng này?")) return;

        setCancelError("");
        setCancellingId(id);

        const result = await cancelOrder(id);

        setCancellingId(null);
        if (!result.ok) setCancelError(result.error);
    };
    if(!orders.length)
    {
        return (
            <section className='cart-empty'>
                <h1>Bạn chưa có đơn hàng nào</h1>
                <Link to='/products' className='btn btn-primary'>Hãy mua hàng ngay</Link>
            </section>
        );
    }
    return (
        <section className='cart-page'>
            <h1>Đơn hàng của tôi</h1>
            {cancelError && <p role="alert">{cancelError}</p>}
            {orders.map((o) =>(
                <article className='order-card' key={o.id}>
                    <header>
                        <div><strong>{o.id}</strong><small>{new Date(o.createdAt).toLocaleString('vi-VN')}</small></div>
                        <span className={`status st-${o.status}`}>{ORDER_STATUS[o.status]}</span>
                    </header>
                    <ul className='mini-list'>
                        {o.items.map((i) => (
                            <li key={i.id}><span>{i.name} <b> * {i.qty}</b></span><span>{formatVND(i.price * i.qty)}</span></li>
                        ))}
                    </ul>
                    <footer>
                        <span>
                            Người nhận: {o.info.fullName} - {o.info.phone}<br />
                            {PAYMENTS[o.info.payment]} - Giao tới: {o.info.address}, {o.info.city}
                        </span>
                        <strong>{formatVND(o.total)}</strong>
                    </footer>
                    {o.status === 'pending' && (
                        <button
                            type="button"
                            className="btn-cancel-order"
                            disabled={cancellingId === o.id}
                            onClick={() => handleCancel(o.id)}
                        >
                            {cancellingId === o.id ? "Đang cập nhật..." : "Huỷ đơn"}
                        </button>
                    )}
                </article>
            ))}
        </section>
    );
}
