import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import * as OD from "../store/orderSlice";
import { selectCurrentUser } from "../store/authSlice";

export function useOrders()
{
    const dispatch = useDispatch();
    const all = useSelector((s) => s.orders.all);
    const placementStatus = useSelector((s) => s.orders.placingStatus);
    const placementError = useSelector((s) => s.orders.placingError);
    const cancellingIds = useSelector((s) => s.orders.cancellingIds);
    const cancelError = useSelector((s) => s.orders.cancelError);
    const user = useSelector(selectCurrentUser);

    const orders = useMemo(() => {
        if(!user) return [];
        const list = all.filter((od) => od.userId === user.id);
        return [...list].sort((a, b) => b.createdAt - a.createdAt);
    }, [all, user]);
    
    const lastShipping = useMemo(() => {
        const info = orders[0]?.info;
        return info ? { phone: info.phone, address: info.address, city: info.city } : null;
    }, [orders]);

    return useMemo(() => ({
        orders,
        lastShipping,
        placementStatus,
        placementError,
        cancellingIds,
        cancelError,
        getOrder: (id) => orders.find((od) => od.id === id) || null,
        placeOrder: (info) => dispatch(OD.placeOrder(info)).unwrap(),
        cancelOrder: (id) => dispatch(OD.cancelOrder(id)).unwrap(),
    }), [orders, lastShipping, placementStatus, placementError, cancellingIds, cancelError, dispatch]);
}
