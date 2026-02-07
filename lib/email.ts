import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;

if (!resendApiKey) {
  throw new Error("Missing RESEND_API_KEY");
}

const resend = new Resend(resendApiKey);

interface OrderEmailProps {
  to: string;
  orderId: string;
  total: number;
}

export const sendOrderConfirmation = async ({ to, orderId, total }: OrderEmailProps) => {
  await resend.emails.send({
    from: "Storefront <orders@storefront.local>",
    to,
    subject: "Your order is confirmed",
    html: `<p>Thanks for your purchase.</p><p>Order ID: ${orderId}</p><p>Total: $${total.toFixed(2)}</p>`
  });
};

export const sendAdminNotification = async ({ to, orderId, total }: OrderEmailProps) => {
  await resend.emails.send({
    from: "Storefront <orders@storefront.local>",
    to,
    subject: "New order received",
    html: `<p>New order ${orderId} placed.</p><p>Total: $${total.toFixed(2)}</p>`
  });
};
