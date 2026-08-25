"use client";
import {
  BriefcaseBusiness,
  Phone,
  Clock3,
  Mail,
  MapPin,
  Send,
} from "lucide-react";

import { FormEvent, useState } from "react";

import toast from "react-hot-toast";
import { useContact } from "../src/hooks/useContact";

// export const metadata = {
//   title: "Contact",
// };
export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactSection />
    </>
  );
}

export function ContactHero() {
  return (
    <section className="relative overflow-hidden bg-[#082B78] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)
            `,
            backgroundSize: "35px 35px",
          }}
        />
      </div>

      {/* Content */}
      <div className="relative  flex  gap-4 flex-col    mx-auto max-w-7xl mt-15 py-10 px-6 md:px-8 lg:px-12">
        <div className="max-w-3xl flex flex-col gap-4 ">
          {/* Label */}
          <div className=" flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-white/10">
              <Phone size={17} className="text-[#00C2F2]" />
            </div>

            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#00C2F2]">
              Contact Us
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-[1.08] tracking-tight md:text-4xl lg:text-5xl">
            Let's Build Something
            <br />
            <span className="text-[#00A9E0]">Great Together..</span>
          </h1>

          {/* Description */}
          <p className=" max-w-2xl text-base leading-7 text-white/80 md:text-md md:leading-8">
            Have a project in mind? Get in touch with our team and let&apos;s
            discuss how we can deliver reliable engineering solutions tailored
            to your needs.
          </p>
        </div>
      </div>
    </section>
  );
}

export function ContactSection() {
  const contactMutation = useContact();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof typeof formData, string>>
  >({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name as keyof typeof formData]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };
  const validateForm = () => {
    const newErrors: Partial<Record<keyof typeof formData, string>> = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required.";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    contactMutation.mutate(formData, {
      onSuccess: (data) => {
        toast.success(data.message || "Message sent successfully!");

        setFormData({
          fullName: "",
          email: "",
          phone: "",
          subject: "",
          message: "",
        });

        setErrors({});
      },

      onError: (error) => {
        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to send your message.",
        );
      },
    });
  };
  return (
    <section className="bg-white py-10 px-6 md:px-8 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:items-start ">
        {/* LEFT — Contact Information */}
        <div className="space-y-6">
          <div className="max-w-xl space-y-4 ">
            <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#0057B8]">
              Get In Touch
            </p>

            <h2 className=" text-3xl font-bold tracking-tight text-[#082B78] md:text-4xl">
              Let&apos;s Talk About Your Project
            </h2>

            <p className=" text-base leading-7 text-gray-600">
              We&apos;re here to answer your questions, discuss your project
              requirements and provide reliable engineering solutions tailored
              to your needs.
            </p>
          </div>

          {/* Contact Details */}
          <div className=" space-y-6">
            {/* Location */}
            <div className="flex gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8f1ff] text-[#082B78]">
                <MapPin size={22} strokeWidth={1.8} />
              </div>

              <div>
                <h3 className="font-semibold text-[#082B78]">Our Location</h3>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  DE Exotic Plaza,
                  <br />
                  6, Opeyemi Adenaya Str.,
                  <br />
                  Ibafo, Ogun State.
                </p>
              </div>
            </div>

            {/* Phone */}
            <div className="flex gap-4 border-t border-gray-100 pt-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8f1ff] text-[#082B78]">
                <Phone size={22} strokeWidth={1.8} />
              </div>

              <div>
                <h3 className="font-semibold text-[#082B78]">Call Us</h3>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  0903 553 9038
                  <br />
                  0805 144 5579
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex gap-4 border-t border-gray-100 pt-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8f1ff] text-[#082B78]">
                <Mail size={22} strokeWidth={1.8} />
              </div>

              <div>
                <h3 className="font-semibold text-[#082B78]">Email Us</h3>

                <p className="mt-1 text-sm text-gray-600">
                  samfosengineering@gmail.com
                </p>
              </div>
            </div>

            {/* Business Hours */}
            <div className="flex gap-4 border-t border-gray-100 pt-6">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8f1ff] text-[#082B78]">
                <Clock3 size={22} strokeWidth={1.8} />
              </div>

              <div>
                <h3 className="font-semibold text-[#082B78]">Business Hours</h3>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Mon - Fri: 8:00 AM - 5:00 PM
                  <br />
                  Saturday: 9:00 AM - 1:00 PM
                  <br />
                  Sunday: Closed
                </p>
              </div>
            </div>
          </div>

          {/* Map */}
          <div className="mt-8 h-56 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
            <iframe
              title="Samfos Engineering Location"
              src="https://www.google.com/maps?q=Ibafo,Ogun,State,Nigeria&output=embed"
              className="h-full w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        {/* RIGHT — Contact Form */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#0057B8]">
            Contact Us
          </p>

          <h2 className="mt-3 text-2xl font-bold text-[#082B78] md:text-3xl">
            Send Us a Message
          </h2>

          <div className="mt-4 h-[2px] w-12 bg-[#00A9E0]" />

          <p className="mt-5 text-sm leading-6 text-gray-600">
            Fill out the form below and our team will get back to you shortly.
          </p>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {/* Name + Email */}
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Full Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={`w-full rounded-md border px-4 py-3 text-sm outline-none transition focus:ring-1 ${
                    errors.fullName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-200 focus:border-[#0057B8] focus:ring-[#0057B8]"
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-gray-800"
                >
                  Email Address <span className="text-red-500">*</span>
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  className={`w-full rounded-md border px-4 py-3 text-sm outline-none transition focus:ring-1 ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-gray-200 focus:border-[#0057B8] focus:ring-[#0057B8]"
                  }`}
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
                )}
              </div>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Phone Number <span className="text-red-500">*</span>
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                className={`w-full rounded-md border px-4 py-3 text-sm outline-none transition focus:ring-1 ${
                  errors.phone
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-200 focus:border-[#0057B8] focus:ring-[#0057B8]"
                }`}
              />

              {errors.phone && (
                <p className="mt-1.5 text-xs text-red-500">{errors.phone}</p>
              )}
            </div>

            {/* Subject */}
            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Subject <span className="text-red-500">*</span>
              </label>

              <input
                id="subject"
                name="subject"
                type="text"
                value={formData.subject}
                onChange={handleChange}
                placeholder="What is this regarding?"
                className={`w-full rounded-md border px-4 py-3 text-sm outline-none transition focus:ring-1 ${
                  errors.subject
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-200 focus:border-[#0057B8] focus:ring-[#0057B8]"
                }`}
              />

              {errors.subject && (
                <p className="mt-1.5 text-xs text-red-500">{errors.subject}</p>
              )}
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-medium text-gray-800"
              >
                Message <span className="text-red-500">*</span>
              </label>

              <textarea
                id="message"
                name="message"
                rows={6}
                value={formData.message}
                onChange={handleChange}
                placeholder="Type your message here..."
                className={`w-full resize-none rounded-md border px-4 py-3 text-sm outline-none transition focus:ring-1 ${
                  errors.message
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                    : "border-gray-200 focus:border-[#0057B8] focus:ring-[#0057B8]"
                }`}
              />

              {errors.message && (
                <p className="mt-1.5 text-xs text-red-500">{errors.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={contactMutation.isPending}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#082B78] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#061f59] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Send size={17} />

              {contactMutation.isPending ? "Sending..." : "Send Message"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Your information is safe with us. We respect your privacy.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
