import { createSlice } from '@reduxjs/toolkit';
import { KEYS, readJSON } from '../lib/storage';
import { MAX_QTY } from '../lib/constants';
import { loggedIn, loggedOut } from './authSlice';
import { loadProducts } from './productsSlice';

export function cleanItems(items, catalog = null) {
    if (!Array.isArray(items)) return [];
    const map = new Map();
    for (const it of items) {
        if (!it || it.id == null) continue;
        const id = String(it.id);
        const product = catalog?.find((p) => p.id === id);
        if (catalog && (!product || product.stock < 1)) continue;
        const qty = Math.floor(Number(it.qty));
        if (!Number.isFinite(qty) || qty < 1) continue;
        const limit = Math.min(product?.stock ?? MAX_QTY, MAX_QTY);
        map.set(id, Math.min((map.get(id) || 0) + qty, limit));
    }
    return [...map].map(([id, qty]) => ({ id, qty }));
}

function loadInitial() {
    const stored = readJSON(KEYS.carts, {});
    const saved = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    const stUsers = readJSON(KEYS.users, []);
    const users = Array.isArray(stUsers) ? stUsers : [];
    const sessionId = readJSON(KEYS.session, null);
    const carts = {};
    for (const key of Object.keys(saved)) carts[key] = cleanItems(saved[key]);
    if (!carts.guest) carts.guest = [];

    const ownerKey = users.some((u) => u && u.id === sessionId) ? sessionId : 'guest';
    if (!carts[ownerKey]) carts[ownerKey] = [];
    return { carts, ownerKey };
}

const current = (state) => state.carts[state.ownerKey];
const update = (state, id, fn) => {
    state.carts[state.ownerKey] = cleanItems(current(state).map((i) => (i.id === id ? fn(i) : i)));
};

const cartSlice = createSlice({
    name: 'cart',
    initialState: loadInitial,
    reducers: {
        addItem(state, { payload: { id, qty = 1 } }) {
            const list = current(state);
            state.carts[state.ownerKey] = cleanItems(
                list.some((i) => i.id === String(id))
                    ? list.map((i) => (i.id === String(id) ? { ...i, qty: i.qty + qty } : i))
                    : [...list, { id: String(id), qty }]
            );
        },
        setQty(state, { payload: { id, qty } }) { update(state, id, (i) => ({ ...i, qty })); },
        increase(state, { payload: id }) { update(state, id, (i) => ({ ...i, qty: i.qty + 1 })); },
        decrease(state, { payload: id }) { update(state, id, (i) => ({ ...i, qty: Math.max(1, i.qty - 1) })); },
        removeItem(state, { payload: id }) {
            state.carts[state.ownerKey] = current(state).filter((i) => i.id !== id);
        },
        clearCart(state) { state.carts[state.ownerKey] = []; },
    },

    extraReducers: (b) => {
        b.addCase(loggedIn, (state, { payload: userId }) => {
            state.carts[userId] = cleanItems([...(state.carts[userId] || []), ...state.carts.guest]);
            state.carts.guest = [];
            state.ownerKey = userId;
        });
        b.addCase(loggedOut, (state) => { state.ownerKey = 'guest'; });
        b.addCase(loadProducts.fulfilled, (state, { payload }) => {
            for (const key of Object.keys(state.carts)) {
                state.carts[key] = cleanItems(state.carts[key], payload);
            }
        });
    },
});

export const { addItem, setQty, increase, decrease, removeItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;

const EMPTY = [];
export const selectCartItems = (s) => s.cart.carts[s.cart.ownerKey] || EMPTY;

const selectAvailableProduct = (state, id) =>
    state.products.items.find((product) => product.id === String(id));

export const addCartItem = (id, requestedQty = 1) => (dispatch, getState) => {
    const state = getState();
    const product = selectAvailableProduct(state, id);
    const currentQty = selectCartItems(state).find((item) => item.id === String(id))?.qty || 0;
    const maxQty = Math.min(product?.stock || 0, MAX_QTY) - currentQty;
    const qty = Math.min(Math.floor(Number(requestedQty)), maxQty);
    if (!product || !Number.isFinite(qty) || qty < 1) return false;
    dispatch(addItem({ id: product.id, qty }));
    return true;
};

export const setCartItemQty = (id, requestedQty) => (dispatch, getState) => {
    const product = selectAvailableProduct(getState(), id);
    if (!product || product.stock < 1) return false;
    const qty = Math.max(1, Math.min(Math.floor(Number(requestedQty)) || 1, product.stock, MAX_QTY));
    dispatch(setQty({ id: String(id), qty }));
    return true;
};

export const increaseCartItem = (id) => (dispatch) => dispatch(addCartItem(id, 1));

export const decreaseCartItem = (id) => (dispatch, getState) => {
    const currentQty = selectCartItems(getState()).find((item) => item.id === String(id))?.qty || 0;
    if (currentQty > 1) dispatch(setQty({ id: String(id), qty: currentQty - 1 }));
};
