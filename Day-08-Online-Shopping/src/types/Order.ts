/**
 * Order type
 * ----------
 * A plain data contract for a placed order. couponCode is optional because an
 * order may be placed without a coupon.
 */
export interface Order {
    orderId: string;
    customerId: number;
    customerName: string;
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    totalAmount: number;
    couponCode?: string;
}
