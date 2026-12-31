import { Resend } from "resend";
import { createHandler } from "@/delivery";
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;
export const POST = createHandler(
  process.env.CONTACT_FROM_EMAIL ?? "",
  resend
    ? async (payload, idempotencyKey) => {
        const { data, error } = await resend.emails.send(payload, {
          idempotencyKey,
        });
        return !!data?.id && !error;
      }
    : undefined,
);
