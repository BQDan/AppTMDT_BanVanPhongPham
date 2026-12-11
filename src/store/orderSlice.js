import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { KEYS, readJSON } from "../lib/storage";
import { MAX_QTY, ORDER_STATUS, PAYMENTS, shippingFor } from "../lib/constants";
import {
    cleanText,
    isValidName,
    isValidEmail,
    isValidPhone,
    isValidAddress,
    isNotEmpty,
} from "../lib/valid";
import { selectCurrentUser, shippingInfoUpdated } from "./authSlice";
import { clearCart, selectCartItems } from "./cartSlice";
import { loadProducts, productStockUpdated } from "./productsSlice";
import { updateProductStock } from "../data/products";

const isValidOrder = (order) => Boolean(
    order && typeof order === "object" && typeof order.id === "string" && order.id &&
    typeof order.userId === "string" && order.userId &&
    order.info && typeof order.info === "object" &&
    Array.isArray(order.items) && order.items.length > 0 &&
    order.items.every((item) => item && item.id && typeof item.name === "string" &&
        Number.isFinite(Number(item.price)) && Number(item.price) >= 0 &&
        Number.isInteger(Number(item.qty)) && Number(item.qty) > 0) &&
    Number.isFinite(Number(order.total)) && Number(order.createdAt) > 0
);

function loadOrders() {
    const raw = readJSON(KEYS.orders, []);
    const all = (Array.isArray(raw) ? raw : []).filter(isValidOrder).map((order) => ({
        ...order,
        status: ORDER_STATUS[order.status] ? order.status : "pending",
    }));
    return {
        all,
        placingStatus: "idle",
        placingError: null,
        cancellingIds: [],
        cancelError: null,
    };
}

const ordersSlice = createSlice({
    name: "orders",
    initialState: loadOrders,
    reducers: {
        orderAdded(state, { payload }) { state.all.push(payload); },
        orderCancelled(state, { payload: id }) {
            const order = state.all.find((item) => item.id === id);
            if (order) order.status = "cancelled";
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase("orders/place/pending", (state) => {
                state.placingStatus = "pending";
                state.placingError = null;
            })
            .addCase("orders/place/fulfilled", (state) => {
                state.placingStatus = "succeeded";
            })
            .addCase("orders/place/rejected", (state, { payload, meta }) => {
                if (meta.condition) return;
                state.placingStatus = "failed";
                state.placingError = payload?._ || "Không thể tạo đơn hàng. Vui lòng thử lại.";
            })
            .addCase("orders/cancel/pending", (state, { meta }) => {
                state.cancellingIds.push(meta.arg);
                state.cancelError = null;
            })
            .addCase("orders/cancel/fulfilled", (state, { meta }) => {
                state.cancellingIds = state.cancellingIds.filter((id) => id !== meta.arg);
            })
            .addCase("orders/cancel/rejected", (state, { meta, payload }) => {
                state.cancellingIds = state.cancellingIds.filter((id) => id !== meta.arg);
                if (!meta.condition) state.cancelError = payload?._ || "Không thể huỷ đơn hàng.";
            });
    },
});

export const { orderAdded, orderCancelled } = ordersSlice.actions;
export default ordersSlice.reducer;

const normalizePhone = (value) => {
    const phone = cleanText(value, 15).replace(/\s+/g, "");
    return phone.startsWith("+84") ? `0${phone.slice(3)}` : phone;
};

function validateInfo(info) {
    const errors = {};
    if (!isValidName(info.fullName)) errors.fullName = "Họ tên từ 2 đến 60 ký tự.";
    if (!isValidPhone(info.phone)) errors.phone = "Số điện thoại không hợp lệ.";
    if (!isValidEmail(info.email)) errors.email = "Email không hợp lệ.";
    if (!isValidAddress(info.address)) errors.address = "Vui lòng nhập địa chỉ cụ thể (số nhà, đường).";
    if (!isNotEmpty(info.city)) errors.city = "Vui lòng nhập tỉnh/thành phố.";
    if (!PAYMENTS[info.payment]) errors.payment = "Vui lòng chọn phương thức thanh toán.";
    return errors;
}

const newOrderId = (orders) => {
    let id;
    do {
        id = `VHD${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
    } while (orders.some((order) => order.id === id));
    return id;
};

async function restoreStock(updatedProducts) {
    let restored = true;
    for (const product of [...updatedProducts].reverse()) {
        try {
            await updateProductStock(product.id, product.previousStock);
        } catch {
            restored = false;
        }
    }
    return restored;
}

export const placeOrder = createAsyncThunk(
    "orders/place",
    async (rawInfo, { dispatch, getState, rejectWithValue }) => {
        try {
            await dispatch(loadProducts({ force: true })).unwrap();
        } catch {
            return rejectWithValue({ _: "Không thể làm mới tồn kho sản phẩm. Vui lòng thử lại." });
        }

        const state = getState();
        const user = selectCurrentUser(state);
        if (!user) return rejectWithValue({ _: "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại để đặt hàng." });

        const cart = selectCartItems(state);
        if (!cart.length) return rejectWithValue({ _: "Giỏ hàng đang trống." });

        const catalog = state.products.items;
        if (!catalog.length) return rejectWithValue({ _: "Chưa tải được dữ liệu sản phẩm. Vui lòng tải lại trang." });

        const info = {
            fullName: cleanText(rawInfo.fullName, 60),
            phone: normalizePhone(rawInfo.phone),
            email: cleanText(rawInfo.email, 120).toLowerCase(),
            address: cleanText(rawInfo.address, 200),
            city: cleanText(rawInfo.city, 60),
            note: cleanText(rawInfo.note, 300),
            payment: rawInfo.payment,
        };
        const errors = validateInfo(info);
        const items = [];
        const problems = [];

        for (const cartItem of cart) {
            const product = catalog.find((item) => item.id === String(cartItem.id));
            const maxQty = product ? Math.min(product.stock, MAX_QTY) : 0;
            if (!product || product.stock < 1) {
                problems.push(`"${product?.name || cartItem.id}" hiện không còn hàng.`);
            } else if (!Number.isInteger(cartItem.qty) || cartItem.qty < 1 || cartItem.qty > maxQty) {
                problems.push(`"${product.name}" chỉ có thể đặt từ 1 đến ${maxQty} sản phẩm.`);
            } else {
                items.push({ id: product.id, name: product.name, price: product.price, qty: cartItem.qty, image: product.image });
            }
        }

        if (problems.length) errors._ = problems.join(" ");
        if (Object.keys(errors).length) return rejectWithValue(errors);

        const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
        const shipping = shippingFor(subtotal);
        const order = {
            id: newOrderId(state.orders.all),
            userId: user.id,
            customer: { id: user.id, name: user.name, email: user.email, phone: user.phone || "" },
            info,
            items,
            subtotal,
            shipping,
            total: subtotal + shipping,
            status: "pending",
            createdAt: Date.now(),
        };

        const updatedProducts = [];
        try {
            for (const item of items) {
                const product = catalog.find((entry) => entry.id === item.id);
                const updated = await updateProductStock(product.id, product.stock - item.qty);
                updatedProducts.push({ id: product.id, previousStock: product.stock, stock: updated.stock });
            }
        } catch (error) {
            const restored = await restoreStock(updatedProducts);
            await dispatch(loadProducts({ force: true }));
            const message = restored
                ? error.message
                : `${error.message} Không thể hoàn tác toàn bộ tồn kho; cần kiểm tra db.json.`;
            return rejectWithValue({ _: message || "Không cập nhật được tồn kho." });
        }

        updatedProducts.forEach((product) => dispatch(productStockUpdated(product)));
        dispatch(orderAdded(order));
        dispatch(clearCart());
        dispatch(shippingInfoUpdated({ userId: user.id, address: info.address, city: info.city }));
        return order;
    },
    { condition: (_, { getState }) => getState().orders.placingStatus !== "pending" },
);

export const cancelOrder = createAsyncThunk(
    "orders/cancel",
    async (id, { dispatch, getState, rejectWithValue }) => {
        const initialState = getState();
        const user = selectCurrentUser(initialState);
        const order = initialState.orders.all.find((item) => item.id === id);
        if (!user || !order || order.userId !== user.id || order.status !== "pending") {
            return rejectWithValue({ _: "Không thể huỷ đơn hàng này." });
        }

        try {
            await dispatch(loadProducts({ force: true })).unwrap();
        } catch {
            return rejectWithValue({ _: "Không thể làm mới tồn kho để hoàn kho. Vui lòng thử lại." });
        }

        const state = getState();

        const updatedProducts = [];
        try {
            for (const item of order.items) {
                const product = state.products.items.find((entry) => entry.id === item.id);
                if (!product) throw new Error(`Không tìm thấy sản phẩm ${item.id} để hoàn kho.`);
                const updated = await updateProductStock(product.id, product.stock + item.qty);
                updatedProducts.push({ id: product.id, previousStock: product.stock, stock: updated.stock });
            }
        } catch (error) {
            const restored = await restoreStock(updatedProducts);
            await dispatch(loadProducts({ force: true }));
            const message = restored
                ? error.message
                : `${error.message} Không thể hoàn tác toàn bộ tồn kho; cần kiểm tra db.json.`;
            return rejectWithValue({ _: message || "Không hoàn kho được." });
        }

        updatedProducts.forEach((product) => dispatch(productStockUpdated(product)));
        dispatch(orderCancelled(id));
        return id;
    },
    {
        condition: (id, { getState }) =>
            !getState().orders.cancellingIds.includes(id),
    },
);
