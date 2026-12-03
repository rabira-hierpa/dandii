interface FieldErrorProps {
  message?: string;
}

export function FieldError({ message }: Readonly<FieldErrorProps>) {
  if (!message) return null;
  return <span className="text-[11.5px] font-medium text-[#B91C1C]">{message}</span>;
}
