import type { ButtonHTMLAttributes, ReactNode } from "react";

/** The only button styles in the app: primary (red), secondary (white), success (green) and quiet. */
type Variant = "primary" | "secondary" | "success" | "quiet";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

/** Wrappers fix the variant but must still accept children - keep it in the props type. */
type FixedVariant = Omit<ButtonProps, "variant"> & { children: ReactNode };

const CLASS: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  success: "btn-success",
  quiet: "btn-quiet",
};

export function Button({ variant = "primary", className = "", type = "button", children, ...rest }: ButtonProps) {
  return (
    <button type={type} className={`${CLASS[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function PrimaryButton(props: FixedVariant) {
  return <Button variant="primary" {...props} />;
}

export function SecondaryButton(props: FixedVariant) {
  return <Button variant="secondary" {...props} />;
}
