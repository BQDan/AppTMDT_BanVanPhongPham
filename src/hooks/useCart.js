import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import * as C from "../store/cartSlice";
import { MAX_QTY } from "../lib/constants";

export { MAX_QTY };

export function useCart()
{
    const dispatch = useDispatch();
    const items = useSelector(C.selectCartItems);
    const products = useSelector((state) => state.products.items);

    return useMemo(() => {
        const lines = (items || []).flatMap((i) => {
            const product = products.find((item) => item.id === i.id);
            if(!product) return [];

            return [{
                ...product,
                qty: i.qty,
                lineTotal: product.price * i.qty
            }];
        });
        return {
            lines,
            count: lines.reduce((s, l) => s + l.qty, 0),
            subtotal: lines.reduce((s, l) => s + l.lineTotal, 0),
            addItem: (id, qty = 1) => dispatch(C.addCartItem(id, qty)),
            setQty: (id, qty) => dispatch(C.setCartItemQty(id, qty)),
            increase: (id) => dispatch(C.increaseCartItem(id)),
            decrease: (id) => dispatch(C.decreaseCartItem(id)),
            removeItem: (id) => dispatch(C.removeItem(id)),
            clearCart: () => dispatch(C.clearCart()),
        };
    }, [items, products, dispatch]);
}
