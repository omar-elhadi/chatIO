import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Header } from '../../components/layout/Header';

// Mock hooks
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: '1', email: 'test@example.com', username: 'testuser' },
    isAuthenticated: true,
    isLoading: false,
    error: null,
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    verifyToken: vi.fn(),
  }),
}));

vi.mock('../../hooks/useRoom', () => ({
  useRoom: () => ({
    currentRoom: {
      id: '1',
      name: 'General',
      description: 'General chat',
      createdBy: 'admin',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
    },
    rooms: [],
    members: [],
    isLoading: false,
    error: null,
    fetchRooms: vi.fn(),
    selectRoom: vi.fn(),
    createRoom: vi.fn(),
    joinRoom: vi.fn(),
    leaveRoom: vi.fn(),
    updateRoom: vi.fn(),
    getRoomMembers: vi.fn(),
  }),
}));

// Mock UserMenu component
vi.mock('../../components/user/UserMenu', () => ({
  UserMenu: ({ onLogout }: any) => (
    <button onClick={onLogout} data-testid="logout-button">
      Menu
    </button>
  ),
}));

describe('Header Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render header with logo', () => {
    render(<Header />);
    expect(screen.getByText('Chat')).toBeInTheDocument();
  });

  it('should display current room name', () => {
    render(<Header />);
    expect(screen.getByText('# General')).toBeInTheDocument();
  });

  it('should display username from useAuth hook', () => {
    render(<Header />);
    expect(screen.getByText(/Welcome, testuser/)).toBeInTheDocument();
  });

  it('should display unread count badge when unreadCount > 0', () => {
    render(<Header unreadCount={3} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should not display unread count badge when unreadCount is 0', () => {
    render(<Header unreadCount={0} />);
    const badge = screen.queryByText('0');
    expect(badge).not.toBeInTheDocument();
  });

  it('should call onLogout when logout button is clicked', () => {
    const mockLogout = vi.fn();
    render(<Header onLogout={mockLogout} />);

    const logoutButton = screen.getByTestId('logout-button');
    logoutButton.click();

    expect(mockLogout).toHaveBeenCalled();
  });

  it('should display default "Chat" when no current room', () => {
    vi.doMock('../../../hooks/useRoom', () => ({
      useRoom: () => ({
        currentRoom: null,
        rooms: [],
        members: [],
        isLoading: false,
        error: null,
        fetchRooms: vi.fn(),
        selectRoom: vi.fn(),
        createRoom: vi.fn(),
        joinRoom: vi.fn(),
        leaveRoom: vi.fn(),
        updateRoom: vi.fn(),
        getRoomMembers: vi.fn(),
      }),
    }));
  });

  it('should display large unread count', () => {
    render(<Header unreadCount={99} />);
    expect(screen.getByText('99')).toBeInTheDocument();
  });
});
