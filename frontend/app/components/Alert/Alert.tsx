import { Alert as ChakraAlert } from "@chakra-ui/react";
import { MdError, MdCheckCircle, MdWarning, MdInfo } from "react-icons/md";
import type { ReactNode } from "react";

type AlertStatus = "error" | "success" | "warning" | "info";
type AlertVariant = "inline" | "boxed";

interface AlertProps {
  status: AlertStatus;
  title: string;
  description?: string | ReactNode;
  icon?: ReactNode;
  variant?: AlertVariant;
  testId?: string;
}

export function Alert({
  status,
  title,
  description,
  icon,
  variant = "inline",
  testId,
}: AlertProps) {
  const defaultIcons: Record<AlertStatus, ReactNode> = {
    error: <MdError />,
    success: <MdCheckCircle />,
    warning: <MdWarning />,
    info: <MdInfo />,
  };

  const displayIcon = icon !== undefined ? icon : defaultIcons[status];

  const baseVariantProps = { flex: "1", alignItems: "center" };
  const variantProps =
    variant === "boxed"
      ? { ...baseVariantProps, borderRadius: "lg", boxShadow: "md" }
      : baseVariantProps;

  return (
    <ChakraAlert.Root status={status} {...variantProps} data-testid={testId}>
      {displayIcon}
      <ChakraAlert.Title>{title}</ChakraAlert.Title>
      {description && (
        <ChakraAlert.Description>{description}</ChakraAlert.Description>
      )}
    </ChakraAlert.Root>
  );
}
