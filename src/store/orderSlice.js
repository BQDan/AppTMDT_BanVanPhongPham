import { createSlice } from '@reduxjs/toolkit';
import { setProductStock } from "../data/products";
import { stockUpdated } from "./productsSlice";
import { KEYS, readJSON } from '../lib/storage';
import { MAX_QTY, ORDER_STATUS, PAYMENTS, shippingFor } from '../lib/constants';
import { cleanText, isValidName, isValidEmail, isValidPhone, isValidAddress, isNotEmpty} from '../lib/valid';
import { selectCurrentUser } from './authSlice';
import { clearCart, selectCartItems } from './cartSlice';

const isValidOrder = (o) => {
    return Boolean(o && typeof o === 'object' && typeof o.id === 'string' && o.id &&
        typeof o.userId === 'string' && o.userId && o.info && typeof o.info === 'object' &&
        Array.isArray(o.items) && o.items.length > 0 &&
        o.items.every((i) => i && i.id && typeof i.name === 'string' &&
            Number.isFinite(Number(i.price)) && Number(i.price) >= 0 &&
            Number.isInteger(Number(i.qty)) && Number(i.qty) > 0) &&
        Number.isFinite(Number(o.total)) && Number(o.createdAt) > 0);
};

function loadOrders() {
    const raw = readJSON(KEYS.orders, []);
    const all = (Array.isArray(raw) ? raw : []).filter(isValidOrder).map((o) => ({
        ...o,
        status: ORDER_STATUS[o.status] ? o.status : 'pending'
    }));
    return {all};
}

const ordersSlice = createSlice({
    name: 'orders',
    initialState: loadOrders,
    reducers: {
        orderAdded(state, { payload }) { state.all.push(payload); },
        orderCancelled(state, { payload: id }) {
            const o = state.all.find((x) => x.id === id);
            if (o) o.status = 'cancelled';
        },
    },
});

export const { orderAdded, orderCancelled } = ordersSlice.actions;
export default ordersSlice.reducer;

const normalizePhone = (p) => {
    const phone = cleanText(p, 15).split(' ').join('');
    return phone.startsWith('+84') ? '0' + phone.slice(3) : phone;
}

function validateInfo(info) {
    const e = {};
    if (!isValidName(info.fullName)) e.fullName = 'Họ tên từ 2 đến 60 ký tự.';
    if (!isValidPhone(info.phone)) e.phone = 'Số điện thoại không hợp lệ.';
    if (!isValidEmail(info.email)) e.email = 'Email không hợp lệ.';
    if (!isValidAddress(info.address)) e.address = 'Vui lòng nhập địa chỉ cụ thể (số nhà, đường).';
    if (!isNotEmpty(info.city)) e.city = 'Vui lòng nhập tỉnh/thành phố.';
    if (!PAYMENTS[info.payment]) e.payment = 'Vui lòng chọn phương thức thanh toán.';
    return e;
}

const newOrderId = (all) => {
    let id;
    do {
        id='VHD' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
    } while (all.some((o) => o.id === id));
    return id;
};

export const placeOrder = (rawInfo) => async (dispatch, getState) => {
    const state = getState();
    const user = selectCurrentUser(state);
    if (!user) return { ok: false, errors: { _: 'Phiên đăng nhập hết hạn, vui lòng đăng nhập lại để đặt hàng.' } };

    const cart = selectCartItems(state);
    if(!cart.length) return { ok: false, errors:{ _: 'Giỏ hàng đang trống.'}};
    const catalog = state.products.items;
    if (!catalog.length) return { ok: false, errors: { _: 'Chưa tải được dữ liệu sản phẩm. Vui lòng tải lại trang và thử lại.' } };

    const info = {
        fullName: cleanText(rawInfo.fullName, 60),
        phone: normalizePhone(rawInfo.phone, 15),
        email: cleanText(rawInfo.email, 120).toLowerCase(),
        address: cleanText(rawInfo.address, 200),
        city: cleanText(rawInfo.city, 60),
        note: cleanText(rawInfo.note, 300),
        payment: rawInfo.payment,
    };
    const errors = validateInfo(info);

    const items = [];
    const problems = [];
    for (const c of cart) {
        const p = catalog.find((product) => product.id === String(c.id));
        if (!p || p.stock < 1) problems.push(`"${p ? p.name : c.id}" hiện không còn hàng.`);
        else if (!Number.isInteger(c.qty) || c.qty < 1 || c.qty > Math.min(p.stock, MAX_QTY)) {
            problems.push(`"${p.name}" chỉ có thể đặt từ 1 đến ${Math.min(p.stock, MAX_QTY)} sản phẩm.`);
        }
        else items.push({ id: p.id, name: p.name, price: p.price, qty: c.qty, image: p.image });
    }
    if(problems.length) errors._ = problems.join(' ');
    if (Object.keys(errors).length) return { ok: false, errors };

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const shipping = shippingFor(subtotal);
    const order = {
        id: newOrderId(state.orders.all),
        userId: user.id,
        customer: { id: user.id, name: user.name, email: user.email, phone: user.phone || '' },
        info,
        items,
        subtotal,
        shipping,
        total: subtotal + shipping,
        status: 'pending',
        createdAt: Date.now(),
    };
    const changedStocks = [];

    try {
        for (const item of items) {
            const product = catalog.find((p) => p.id === item.id);
            const newStock = product.stock - item.qty;

            await setProductStock(product.id, newStock);

            changedStocks.push({
                id: product.id,
                stock: product.stock,
            });

            dispatch(stockUpdated({
                id: product.id,
                stock: newStock,
            }));
        }
    } catch (error) {
        // Nếu cập nhật một sản phẩm thất bại, cố gắng hoàn lại các sản phẩm
        // đã cập nhật trước đó để đơn chưa được tạo với tồn kho lệch.
        for (const previous of changedStocks.slice().reverse()) {
            try {
                await setProductStock(previous.id, previous.stock);
                dispatch(stockUpdated(previous));
            } catch (rollbackError) {
                console.error("Không thể hoàn tác tồn kho:", rollbackError);
            }
        }

        return {
            ok: false,
            errors: {
                _: error.message || "Không cập nhật được tồn kho. Vui lòng thử lại.",
            },
        };
    }
    dispatch(orderAdded(order));
    dispatch(clearCart());
    return { ok: true, order };
};
export const cancelOrder = (id) => async (dispatch, getState) => {
    const state = getState();
    const user = selectCurrentUser(state);
    const order = state.orders.all.find((item) => item.id === id);

    if (!user || !order || order.userId !== user.id || order.status !== "pending") {
        return { ok: false, error: "Không thể hủy đơn hàng này." };
    }

    const changedStocks = [];

    try {
        for (const item of order.items) {
            const product = state.products.items.find(
                (p) => p.id === String(item.id)
            );

            if (!product) {
                throw new Error(`Không tìm thấy sản phẩm ${item.name}.`);
            }

            const newStock = product.stock + item.qty;

            await setProductStock(product.id, newStock);

            changedStocks.push({
                id: product.id,
                stock: product.stock,
            });

            dispatch(stockUpdated({
                id: product.id,
                stock: newStock,
            }));
        }
    } catch (error) {
        for (const previous of changedStocks.slice().reverse()) {
            try {
                await setProductStock(previous.id, previous.stock);
                dispatch(stockUpdated(previous));
            } catch (rollbackError) {
                console.error("Không thể hoàn tác tồn kho:", rollbackError);
            }
        }

        return {
            ok: false,
            error: error.message || "Không cập nhật được tồn kho.",
        };
    }

    dispatch(orderCancelled(id));
    return { ok: true };
};