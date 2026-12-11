export const ROLES = {CUSTOMER: 'customer'};
export const MAX_QTY = 99;
export const FREE_SHIP_FROM = 150000;
export const SHIP_FEE = 15000;
export const PAYMENTS = {
    cod: 'Thanh toán khi nhận hàng (COD)',
    bank: 'Chuyển khoản ngân hàng (thủ công)'
};
export const ORDER_STATUS = {
    pending: 'Chờ xác nhận',
    shipping: 'đang giao',
    done: 'Hoàn thành đơn',
    cancelled: 'Đã huỷ'
};
export const shippingFor = (subtotal) => (
    subtotal === 0 ||
    subtotal >= FREE_SHIP_FROM ? 0 : SHIP_FEE
);

export const CATEGORY_NAMES = {
    paper: 'Giấy in - Giấy photo',
    notebook: 'Tập vở - sổ tay',
    pen: 'Dụng cụ viết',
    file: 'File & lưu trữ',
    device: 'Thiết bị văn phòng'
};
