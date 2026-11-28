import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  ReactNode,
} from "react";

interface FormFieldProps {
  label: string;
  required?: boolean;
  children: ReactNode;
  hint?: string;
  error?: string;
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

interface TextAreaInputProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

const fieldClassName =
  "w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-50";

const getFieldClassName = (error?: string, className = "") =>
  `${fieldClassName} ${
    error
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-gray-200 focus:border-[#3459E6] focus:ring-blue-100"
  } ${className}`;

export function FormField({
  label,
  required = false,
  children,
  hint,
  error,
}: FormFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}

      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-gray-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextInput({ error, className, ...props }: TextInputProps) {
  return (
    <input
      {...props}
      aria-invalid={!!error}
      className={getFieldClassName(error, className)}
    />
  );
}

export function SelectInput({ error, className, ...props }: SelectInputProps) {
  return (
    <select
      {...props}
      aria-invalid={!!error}
      className={getFieldClassName(error, className)}
    />
  );
}

export function TextAreaInput({
  error,
  className,
  ...props
}: TextAreaInputProps) {
  return (
    <textarea
      {...props}
      aria-invalid={!!error}
      className={`${getFieldClassName(error, className)} resize-y`}
    />
  );
}
