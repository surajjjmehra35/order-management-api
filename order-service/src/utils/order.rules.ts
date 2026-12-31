export type OrderItemInput = {
  product_name: string;
  quantity: number;
  price: number;
};

export const calculateOrderTotal = (items: OrderItemInput[]) => {
  return items.reduce(
    (total, item) => total + item.quantity * item.price,
    0
  );
};

export const canTransitionOrderStatus = (
  currentStatus: string,
  newStatus: string
) => {
  const allowedTransitions: Record<string, string[]> = {
    pending: ["paid"],
    paid: ["shipped"]
  };

  return allowedTransitions[currentStatus]?.includes(newStatus) ?? false;
};