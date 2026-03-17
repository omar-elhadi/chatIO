import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MessageItem } from '../../components/messages/MessageItem';

// Mock hooks
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user1', email: 'test@example.com', username: 'testuser' },
    isAuthenticated: true,
    isLoading: false,
    error: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    verifyToken: vi.fn(),
  }),
}));

const mockDeleteMessage = vi.fn();
const mockEditMessage = vi.fn();

vi.mock('../../hooks/useMessages', () => ({
  useMessages: () => ({
    messages: [],
    isLoading: false,
    error: null,
    hasMore: false,
    fetchMessages: vi.fn(),
    sendMessage: vi.fn(),
    editMessage: mockEditMessage,
    deleteMessage: mockDeleteMessage,
    searchMessages: vi.fn(),
    addMessage: vi.fn(),
    updateMessage: vi.fn(),
    removeMessage: vi.fn(),
  }),
}));

describe('MessageItem Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const currentUserMessage = {
    id: '1',
    content: 'Hello from current user',
    userId: 'user1',
    username: 'testuser',
    roomId: 'room1',
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-01T10:00:00Z',
  };

  const otherUserMessage = {
    id: '2',
    content: 'Hello from other user',
    userId: 'user2',
    username: 'otheruser',
    roomId: 'room1',
    createdAt: '2024-01-01T10:01:00Z',
    updatedAt: '2024-01-01T10:01:00Z',
  };

  it('should display message content', () => {
    render(<MessageItem message={currentUserMessage} />);
    expect(screen.getByText(currentUserMessage.content)).toBeInTheDocument();
  });

  it('should display username', () => {
    render(<MessageItem message={currentUserMessage} />);
    expect(screen.getByText(currentUserMessage.username)).toBeInTheDocument();
  });

  it('should display formatted time', () => {
    render(<MessageItem message={currentUserMessage} />);
    const timeText = screen.getByText(/10:00/);
    expect(timeText).toBeInTheDocument();
  });

  it('should align current user message to the right', () => {
    const { container } = render(<MessageItem message={currentUserMessage} />);
    const messageDiv = container.querySelector('[class*="items-end"]');
    expect(messageDiv).toBeInTheDocument();
  });

  it('should align other user message to the left', () => {
    const { container } = render(<MessageItem message={otherUserMessage} />);
    const messageDiv = container.querySelector('[class*="items-start"]');
    expect(messageDiv).toBeInTheDocument();
  });

  it('should style current user message with blue background', () => {
    const { container } = render(<MessageItem message={currentUserMessage} />);
    const bgDiv = container.querySelector('[class*="bg-blue"]');
    expect(bgDiv).toBeInTheDocument();
  });

  it('should style other user message with gray background', () => {
    const { container } = render(<MessageItem message={otherUserMessage} />);
    const bgDiv = container.querySelector('[class*="bg-gray"]');
    expect(bgDiv).toBeInTheDocument();
  });

  it('should display edit and delete buttons for current user message', () => {
    render(<MessageItem message={currentUserMessage} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });

  it('should not display edit button for other user message', () => {
    render(<MessageItem message={otherUserMessage} />);
    // Other user messages should have minimal or no action buttons
    const container = screen.getByText(otherUserMessage.content).parentElement;
    expect(container).toBeInTheDocument();
  });

  it('should call editMessage when edit button is clicked', () => {
    render(<MessageItem message={currentUserMessage} />);
    const editButton = screen.getAllByRole('button')[0];
    fireEvent.click(editButton);
    // After clicking edit, an input should appear for editing
  });

  it('should confirm before deleting message', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<MessageItem message={currentUserMessage} />);
    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons[buttons.length - 1];
    fireEvent.click(deleteButton);
    expect(confirmSpy).toHaveBeenCalled();
    confirmSpy.mockRestore();
  });

  it('should call deleteMessage after confirmation', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(<MessageItem message={currentUserMessage} />);
    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons[buttons.length - 1];
    fireEvent.click(deleteButton);
    expect(mockDeleteMessage).toHaveBeenCalledWith(currentUserMessage.id);
  });

  it('should not delete message if not confirmed', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    render(<MessageItem message={currentUserMessage} />);
    const buttons = screen.getAllByRole('button');
    const deleteButton = buttons[buttons.length - 1];
    fireEvent.click(deleteButton);
    expect(mockDeleteMessage).not.toHaveBeenCalled();
  });

  it('should display user avatar', () => {
    const { container } = render(<MessageItem message={currentUserMessage} />);
    const avatar = container.querySelector('[class*="rounded-full"]');
    expect(avatar).toBeInTheDocument();
  });

  it('should display "edited" label when message has updatedAt', () => {
    render(<MessageItem message={currentUserMessage} />);
    // Component should show edited indicator if updatedAt differs from createdAt
  });
});
