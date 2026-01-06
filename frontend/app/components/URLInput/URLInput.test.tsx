import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { ChakraProvider } from "@chakra-ui/react";
import { system } from "../../theme";
import { URLInput } from "./URLInput";

const TestWrapper = ({
  onRemove,
  showRemove = true,
  rules,
}: {
  onRemove?: () => void;
  showRemove?: boolean;
  rules?: any;
}) => {
  const { control } = useForm({
    defaultValues: {
      url: "",
    },
    mode: "onChange",
  });

  return (
    <ChakraProvider value={system}>
      <URLInput
        name="url"
        control={control}
        onRemove={onRemove}
        showRemove={showRemove}
        rules={rules}
      />
    </ChakraProvider>
  );
};

describe("URLInput", () => {
  it("renders with React Hook Form", () => {
    render(<TestWrapper />);

    const input = screen.getByLabelText("URL input");
    expect(input).toBeInTheDocument();
  });

  it("displays error message when validation fails", async () => {
    const user = userEvent.setup();
    const rules = {
      required: "URL is required",
    };

    render(<TestWrapper rules={rules} />);

    const input = screen.getByLabelText("URL input");

    await user.type(input, "test");
    await user.clear(input);
    await user.tab();

    const errorMessage = await screen.findByText(
      "URL is required",
      {},
      { timeout: 3000 }
    );
    expect(errorMessage).toBeInTheDocument();
  });

  it("calls onRemove when delete button clicked", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();

    render(<TestWrapper onRemove={onRemove} showRemove={true} />);

    const removeButton = screen.getByLabelText("Remove URL");
    await user.click(removeButton);

    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("does not show remove button when showRemove is false", () => {
    render(<TestWrapper showRemove={false} />);

    const removeButton = screen.queryByLabelText("Remove URL");
    expect(removeButton).not.toBeInTheDocument();
  });

  it("shows remove button when showRemove is true", () => {
    const onRemove = vi.fn();
    render(<TestWrapper onRemove={onRemove} showRemove={true} />);

    const removeButton = screen.getByLabelText("Remove URL");
    expect(removeButton).toBeInTheDocument();
  });

  it("has proper ARIA attributes", () => {
    render(<TestWrapper />);

    const input = screen.getByLabelText("URL input");
    expect(input).toHaveAttribute("aria-label", "URL input");
    expect(input).toHaveAttribute("type", "url");
  });

  it("applies error styling when error exists", async () => {
    const user = userEvent.setup();
    const rules = {
      required: "URL is required",
    };

    render(<TestWrapper rules={rules} />);

    const input = screen.getByLabelText("URL input");

    await user.type(input, "test");
    await user.clear(input);
    await user.tab();

    await screen.findByText("URL is required", {}, { timeout: 3000 });
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});
