const PRODUCTS_API = `${import.meta.env.VITE_PRODUCTS_API || "http://localhost:3001"}/products`;

export function normalizeProduct(product) {
    return {
        ...product,
        id: String(product.id),
        price: Number(String(product.price).replace(/[^\d]/g, "")),
        stock: Number(product.stock ?? (product.status === "Còn hàng" ? 99 : 0)),
    };
}

export async function fetchProducts() {
    const response = await fetch(PRODUCTS_API);
    if (!response.ok) {
        throw new Error(`Không thể tải danh sách sản phẩm (HTTP ${response.status}).`);
    }

    const products = await response.json();
    if (!Array.isArray(products)) {
        throw new Error("API sản phẩm trả về dữ liệu không hợp lệ.");
    }

    return products.map(normalizeProduct);
}
export async function setProductStock(productId, stock) {
    const response = await fetch(
        `${PRODUCTS_API}/${encodeURIComponent(productId)}`,
        {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ stock }),
        }
    );

    if (!response.ok) {
        throw new Error(`Không cập nhật được tồn kho (HTTP ${response.status}).`);
    }

    return normalizeProduct(await response.json());
}
