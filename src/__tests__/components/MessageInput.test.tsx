import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MessageInput } from '../../components/messages/MessageInput';

describe('MessageInput Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockOnSend = vi.fn();

  it('should render input field with placeholder', () => {
    render(<MessageInput onSend={mockOnSend} />);
    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
  });

  it('should render send button', () => {
    render(<MessageInput onSend={mockOnSend} />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should update input value when user types', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...') as HTMLInputElement;
    await user.type(input, 'Hello world');

    expect(input.value).toBe('Hello world');
  });

  it('should call onSend when send button is clicked', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, 'Test message');

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    expect(mockOnSend).toHaveBeenCalledWith('Test message');
  });

  it('should clear input after successful send', async () => {
    const user = userEvent.setup();
    mockOnSend.mockResolvedValue(undefined);

    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...') as HTMLInputElement;
    await user.type(input, 'Test message');
    expect(input.value).toBe('Test message');

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    await waitFor(() => {
      expect(input.value).toBe('');
    });
  });

  it('should send message on Enter key', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, 'Test message{Enter}');

    expect(mockOnSend).toHaveBeenCalledWith('Test message');
  });

  it('should not send message on Shift+Enter', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, 'Test{Shift>}{Enter}{/Shift}');

    expect(mockOnSend).not.toHaveBeenCalled();
  });

  it('should not send empty message', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    expect(mockOnSend).not.toHaveBeenCalled();
  });

  it('should not send message with only whitespace', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, '   ');

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    expect(mockOnSend).not.toHaveBeenCalled();
  });

  it('should trim message before sending', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, '  Test message  ');

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    expect(mockOnSend).toHaveBeenCalledWith('Test message');
  });

  it('should disable input when disabled prop is true', () => {
    render(<MessageInput onSend={mockOnSend} disabled={true} />);

    const input = screen.getByPlaceholderText('Type your message...') as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });

  it('should disable send button when disabled prop is true', () => {
    render(<MessageInput onSend={mockOnSend} disabled={true} />);

    const sendButton = screen.getByRole('button') as HTMLButtonElement;
    expect(sendButton.disabled).toBe(true);
  });

  it('should disable send button when input is empty', () => {
    render(<MessageInput onSend={mockOnSend} />);

    const sendButton = screen.getByRole('button') as HTMLButtonElement;
    expect(sendButton.disabled).toBe(true);
  });

  it('should enable send button when input has content', async () => {
    const user = userEvent.setup();
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, 'Message');

    const sendButton = screen.getByRole('button') as HTMLButtonElement;
    expect(sendButton.disabled).toBe(false);
  });

  it('should handle send errors gracefully', async () => {
    const user = userEvent.setup();
    mockOnSend.mockRejectedValueOnce(new Error('Network error'));

    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, 'Test message');

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    await waitFor(() => {
      expect(mockOnSend).toHaveBeenCalled();
    });
  });

  it('should prevent multiple sends while one is in progress', async () => {
    const user = userEvent.setup();
    mockOnSend.mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, 'Test');

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);
    await user.click(sendButton);

    await waitFor(() => {
      expect(mockOnSend).toHaveBeenCalledTimes(1);
    });
  });

  it('should autofocus on input field', () => {
    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...') as HTMLInputElement;
    expect(input).toEqual(document.activeElement);
  });

  it('should handle long messages', async () => {
    const user = userEvent.setup();
    const longMessage = 'A'.repeat(1000);

    render(<MessageInput onSend={mockOnSend} />);

    const input = screen.getByPlaceholderText('Type your message...');
    await user.type(input, longMessage);

    const sendButton = screen.getByRole('button');
    await user.click(sendButton);

    expect(mockOnSend).toHaveBeenCalledWith(longMessage);
  });
});
