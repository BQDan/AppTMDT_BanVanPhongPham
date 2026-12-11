import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchProducts } from "../data/products";

export const loadProducts = createAsyncThunk(
    "products/load",
    async (_, { rejectWithValue }) => {
        try {
            return await fetchProducts();
        } catch (error) {
            return rejectWithValue(error.message || "Không thể tải sản phẩm.");
        }
    },
    {
        condition: (options, { getState }) =>
            options?.force || !["loading", "succeeded"].includes(getState().products.status),
    },
);

const productsSlice = createSlice({
    name: "products",
    initialState: { items: [], status: "idle", error: null },
    reducers: {
        productStockUpdated(state, { payload }) {
            const product = state.items.find((item) => item.id === payload.id);
            if (product) product.stock = payload.stock;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadProducts.pending, (state) => {
                state.status = "loading";
                state.error = null;
            })
            .addCase(loadProducts.fulfilled, (state, { payload }) => {
                state.items = payload;
                state.status = "succeeded";
            })
            .addCase(loadProducts.rejected, (state, { payload, meta }) => {
                if (meta.condition) return;
                state.status = "failed";
                state.error = payload || "Không thể tải sản phẩm.";
            });
    },
});

export const { productStockUpdated } = productsSlice.actions;
export default productsSlice.reducer;
