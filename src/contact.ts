import { emailLink } from "./data/identity";
export type Message = {
  name: string;
  email: string;
  message: string;
  website: string;
};
export const empty: Message = { name: "", email: "", message: "", website: "" };
export const limits = { name: 100, email: 254, message: 4000 };
export function validate(input: unknown): Message | null {
  if (!input || typeof input !== "object") return null;
  const item = input as Record<string, unknown>;
  if (Object.keys(empty).some((key) => typeof item[key] !== "string"))
    return null;
  const { name, email, message, website } = item as Message;
  if (
    website ||
    !name.trim() ||
    !message.trim() ||
    name.length > limits.name ||
    message.length > limits.message ||
    email.length > limits.email ||
    /[\r\n\0]/.test(name + email) ||
    message.includes("\0") ||
    !/^[^\s<>,;@]+@[^\s<>,;@]+\.[^\s<>,;@]+$/.test(email.trim())
  )
    return null;
  return {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
    website: "",
  };
}
export function draft(data: Message) {
  const subject =
    "Portfolio enquiry" +
    (data.name.trim()
      ? " from " + data.name.trim().replace(/[\r\n]/g, " ")
      : "");
  return (
    emailLink +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(data.message + "\n\n" + data.name + "\n" + data.email)
  );
}
