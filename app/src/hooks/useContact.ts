import { useMutation } from "@tanstack/react-query";
import { ContactFormData, sendContactMessage } from "../services/ContactApi";

export function useContact() {
  return useMutation({
    mutationFn: (formData: ContactFormData) => sendContactMessage(formData),
  });
}
