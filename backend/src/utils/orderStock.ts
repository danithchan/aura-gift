import prisma from "../lib/prisma";

type TxClient = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

// ប្រគល់ stock វិញ ហើយ cancel order ដែលមិនទាន់បង់ប្រាក់
// onlyPending = true → cancel បានតែ order ដែល status នៅ PENDING (ប្រើសម្រាប់អតិថិជន)
export const releaseUnpaidOrder = async (
  tx: TxClient,
  orderId: number,
  options: { onlyPending?: boolean } = {}
) => {
  // claim ជាមុន ការពារ release ពីរដង
  const claimed = await tx.order.updateMany({
    where: {
      id: orderId,
      paymentStatus: "UNPAID",
      status: options.onlyPending
        ? "PENDING"
        : {
            in: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"],
          },
    },
    data: { status: "CANCELLED" },
  });

  if (claimed.count === 0) return false;

  const items = await tx.orderItem.findMany({
    where: { orderId },
    select: { productId: true, quantity: true },
  });

  for (const item of items) {
    await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } },
    });
  }

  return true;
};