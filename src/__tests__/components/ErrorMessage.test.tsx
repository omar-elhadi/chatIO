import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorMessage } from '../../components/ui/ErrorMessage';

describe('ErrorMessage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should display error message text', () => {
    render(<ErrorMessage message="An error occurred" />);
    expect(screen.getByText('An error occurred')).toBeInTheDocument();
  });

  it('should display custom error messages', () => {
    render(<ErrorMessage message="Failed to load data" />);
    expect(screen.getByText('Failed to load data')).toBeInTheDocument();
  });

  it('should display close button when onClose is provided', () => {
    const mockOnClose = vi.fn();
    render(<ErrorMessage message="Error" onClose={mockOnClose} />);
    expect(screen.getByText('✕')).toBeInTheDocument();
  });

  it('should not display close button when onClose is not provided', () => {
    render(<ErrorMessage message="Error" />);
    expect(screen.queryByText('✕')).not.toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    const mockOnClose = vi.fn();
    render(<ErrorMessage message="Error" onClose={mockOnClose} />);
    const closeButton = screen.getByText('✕');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should display error with red styling', () => {
    const { container } = render(<ErrorMessage message="Error" />);
    const errorDiv = container.querySelector('[class*="bg-red"]');
    expect(errorDiv).toBeInTheDocument();
  });

  it('should display message in red text color', () => {
    const { container } = render(<ErrorMessage message="Error" />);
    const messageText = container.querySelector('[class*="text-red"]');
    expect(messageText).toBeInTheDocument();
  });

  it('should display error with border', () => {
    const { container } = render(<ErrorMessage message="Error" />);
    const errorDiv = container.querySelector('[class*="border"]');
    expect(errorDiv).toBeInTheDocument();
  });

  it('should display error with rounded corners', () => {
    const { container } = render(<ErrorMessage message="Error" />);
    const errorDiv = container.querySelector('[class*="rounded"]');
    expect(errorDiv).toBeInTheDocument();
  });

  it('should display error with padding', () => {
    const { container } = render(<ErrorMessage message="Error" />);
    const errorDiv = container.querySelector('[class*="p-"]');
    expect(errorDiv).toBeInTheDocument();
  });

  it('should render multiple error messages independently', () => {
    const { container: container1 } = render(
      <ErrorMessage message="Error 1" />
    );
    const { container: container2 } = render(
      <ErrorMessage message="Error 2" />
    );

    expect(container1).toHaveTextContent('Error 1');
    expect(container2).toHaveTextContent('Error 2');
  });

  it('should handle long error messages', () => {
    const longMessage = 'This is a very long error message that might wrap across multiple lines in the UI';
    render(<ErrorMessage message={longMessage} />);
    expect(screen.getByText(longMessage)).toBeInTheDocument();
  });

  it('should display flex layout', () => {
    const { container } = render(
      <ErrorMessage message="Error" onClose={vi.fn()} />
    );
    const errorDiv = container.querySelector('[class*="flex"]');
    expect(errorDiv).toBeInTheDocument();
  });

  it('should display items between message and close button', () => {
    const { container } = render(
      <ErrorMessage message="Error" onClose={vi.fn()} />
    );
    const wrapper = container.querySelector('[class*="justify-between"]');
    expect(wrapper).toBeInTheDocument();
  });

  it('should call onClose multiple times if button is clicked multiple times', () => {
    const mockOnClose = vi.fn();
    render(<ErrorMessage message="Error" onClose={mockOnClose} />);
    const closeButton = screen.getByText('✕');

    fireEvent.click(closeButton);
    fireEvent.click(closeButton);
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(3);
  });

  it('should handle empty error message string', () => {
    render(<ErrorMessage message="" />);
    const errorDiv = screen.getByText('');
    expect(errorDiv).toBeInTheDocument();
  });

  it('should display error message with special characters', () => {
    const message = 'Error: Invalid input <script>';
    render(<ErrorMessage message={message} />);
    expect(screen.getByText(message)).toBeInTheDocument();
  });
});
