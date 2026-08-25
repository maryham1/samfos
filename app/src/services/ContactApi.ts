export type ContactFormData = {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

type ContactResponse = {
  success: boolean;
  message: string;
  data?: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    createdAt: string;
  };
};

export async function sendContactMessage(
  formData: ContactFormData,
): Promise<ContactResponse> {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contact`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(formData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to send message.");
  }

  return data;
}
