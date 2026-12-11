import { Link } from 'react-router-dom';
import { useOrders } from "../hooks/useOrders";
import { ORDER_STATUS, PAYMENTS } from '../lib/constants';
import { formatVND } from '../lib/format';
import '../css/cart.css';
import '../css/account.css';

export default function Orders()
{
    const {orders, cancelOrder, cancellingIds, cancelError} = useOrders();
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
            {cancelError && <div className='alert alert-error' role='alert'>{cancelError}</div>}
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
                        <button type='button' className='btn-cancel-order'
                            disabled={cancellingIds.includes(o.id)}
                            onClick={() => {if(window.confirm('Huỷ đơn hàng này?')) cancelOrder(o.id).catch(() => {}); }}>
                            {cancellingIds.includes(o.id) ? 'Đang huỷ...' : 'Huỷ đơn'}
                        </button>
                    )}
                </article>
            ))}
        </section>
    );
}
