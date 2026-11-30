/**
 * The phone fixture (promoted from the P0 spike, `reports/spikes/uniwind.md`): a Button drawn with `Pressable` + `Text` and className
 * utilities only, through Uniwind's native runtime (`react-native` here is Uniwind's wrappers: `uniwind/hooks.mjs` routes this folder). Not a
 * kit component. Each state variant is a different hook: `active:` the Pressable's press, `disabled:` the prop, `data-[state=loading]:` a prop,
 * `dark:` the scheme, `ios:` / `android:` the platform. `broken` draws the primary fill with the secondary's: the failing case.
 */
import type { ComponentType } from "react";
import { Pressable as RNPressable, Text as RNText, type PressableProps, type TextProps } from "react-native";
import { extendTailwindMerge } from "tailwind-merge";

// Uniwind's wrappers take `className` (and read `data-*` props); React Native's own types do not say so.
const Pressable = RNPressable as unknown as ComponentType<PressableProps & { className?: string; "data-state"?: string }>;
const Text = RNText as unknown as ComponentType<TextProps & { className?: string }>;

/** tailwind-merge with the fixture's theme keys, so a part's `className` replaces the kit's class in its group. Required on the phone too. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["control"],
      spacing: ["control-xs", "control-md", "control-xl"],
      text: ["control"],
      color: ["background", "primary", "primary-active", "primary-foreground", "secondary", "secondary-active", "secondary-foreground", "border", "destructive", "destructive-active", "destructive-foreground"],
    },
  },
});
const cn = (...parts: (string | false | null | undefined)[]) => twMerge(parts.filter(Boolean).join(" "));

export type PhoneButtonVariant = "primary" | "secondary" | "danger";
export type PhoneButtonSize = "sm" | "md" | "lg";

const root = {
  base: "flex-row items-center justify-center self-start rounded-control gap-1.5 disabled:opacity-45 data-[state=loading]:opacity-80",
  variant: {
    primary: "bg-primary active:bg-primary-active",
    secondary: "bg-secondary border border-border active:bg-secondary-active",
    danger: "bg-destructive active:bg-destructive-active",
  },
  size: { sm: "h-control-xs px-3", md: "h-control-md px-4", lg: "h-control-xl px-5" },
} as const;

const label = {
  base: "text-control font-semibold dark:tracking-wide android:font-medium",
  variant: { primary: "text-primary-foreground", secondary: "text-secondary-foreground", danger: "text-destructive-foreground" },
} as const;

export interface PhoneButtonProps {
  label: string;
  variant?: PhoneButtonVariant;
  size?: PhoneButtonSize;
  disabled?: boolean;
  loading?: boolean;
  onPress?: () => void;
  className?: string;
  labelClassName?: string;
  style?: object;
  broken?: boolean;
}

export function PhoneButton({ label: text, variant = "primary", size = "md", disabled = false, loading = false, onPress, className, labelClassName, style, broken = false }: PhoneButtonProps) {
  const fill = broken && variant === "primary" ? root.variant.secondary : root.variant[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled || loading}
      data-state={loading ? "loading" : "idle"}
      onPress={() => onPress?.()}
      className={cn(root.base, fill, root.size[size], className)}
      style={style}
    >
      <Text numberOfLines={1} className={cn(label.base, label.variant[variant], labelClassName)}>
        {text}
      </Text>
    </Pressable>
  );
}
