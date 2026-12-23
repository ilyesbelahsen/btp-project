import { ActivityIndicator, TouchableOpacity, Text } from "react-native";
import type { TouchableOpacityProps } from "react-native";
import { COLORS } from "@/src/constants/theme";

type ButtonVariant = "primary" | "danger" | "ghost";

type ButtonProps = TouchableOpacityProps & {
  label: string;
  variant?: ButtonVariant;
  loading?: boolean;
  icon?: React.ReactNode;
  className?: string;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "min-h-11 bg-primary rounded-md py-2.5 px-4 items-center flex-row justify-center",
  danger:
    "min-h-11 bg-danger rounded-md py-2.5 px-4 flex-row items-center justify-center gap-1.5",
  ghost:
    "min-h-11 bg-surface border border-stone-200 rounded-md py-2.5 px-4 items-center justify-center",
};

const LABEL_CLASSES: Record<ButtonVariant, string> = {
  primary: "text-surface text-sm font-semibold",
  danger: "text-surface text-sm font-semibold",
  ghost: "text-brand text-sm font-semibold",
};

export function Button({
  label,
  variant = "primary",
  loading = false,
  icon,
  disabled,
  className,
  ...props
}: ButtonProps) {
  return (
    <TouchableOpacity
      {...props}
      activeOpacity={0.82}
      className={`${VARIANT_CLASSES[variant]} ${disabled || loading ? "opacity-60" : ""} ${className ?? ""}`.trim()}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "ghost" ? COLORS.brand : COLORS.white}
        />
      ) : (
        <>
          {icon}
          <Text className={LABEL_CLASSES[variant]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
