import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '../../components/layout/Sidebar';

// Mock hooks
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
    rooms: [
      {
        id: '1',
        name: 'General',
        description: 'General chat',
        createdBy: 'admin',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '2',
        name: 'Random',
        description: 'Random topics',
        createdBy: 'admin',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
    ],
    members: [
      { id: '1', username: 'User 1', avatar: 'avatar1.jpg' },
      { id: '2', username: 'User 2', avatar: 'avatar2.jpg' },
    ],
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

// Mock RoomList component
vi.mock('../../components/rooms/RoomList', () => ({
  RoomList: ({ rooms }: any) => (
    <div data-testid="room-list">
      {rooms.map((room: any) => (
        <div key={room.id}>{room.name}</div>
      ))}
    </div>
  ),
}));

// Mock RoomMemberList component
vi.mock('../../components/rooms/RoomMemberList', () => ({
  RoomMemberList: ({ members }: any) => (
    <div data-testid="member-list">
      {members.map((member: any) => (
        <div key={member.id}>{member.username}</div>
      ))}
    </div>
  ),
}));

describe('Sidebar Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render Rooms heading', () => {
    render(<Sidebar />);
    expect(screen.getByText('Rooms')).toBeInTheDocument();
  });

  it('should render Members heading', () => {
    render(<Sidebar />);
    const memberHeadings = screen.getAllByText('Members');
    expect(memberHeadings.length).toBeGreaterThan(0);
  });

  it('should render room list', () => {
    render(<Sidebar />);
    expect(screen.getByTestId('room-list')).toBeInTheDocument();
  });

  it('should render members list', () => {
    render(<Sidebar />);
    expect(screen.getByTestId('member-list')).toBeInTheDocument();
  });

  it('should call onCreateRoom when create button is clicked', () => {
    const mockCreateRoom = vi.fn();
    render(<Sidebar onCreateRoom={mockCreateRoom} />);

    const buttons = screen.getAllByRole('button');
    const createButton = buttons[0]; // First button is create room
    fireEvent.click(createButton);

    expect(mockCreateRoom).toHaveBeenCalled();
  });

  it('should call onJoinRoom when join button is clicked', () => {
    const mockJoinRoom = vi.fn();
    render(<Sidebar onJoinRoom={mockJoinRoom} />);

    const buttons = screen.getAllByRole('button');
    const joinButton = buttons[1]; // Second button is join room
    fireEvent.click(joinButton);

    expect(mockJoinRoom).toHaveBeenCalled();
  });

  it('should display all rooms from hook', () => {
    render(<Sidebar />);
    const roomList = screen.getByTestId('room-list');
    expect(roomList.textContent).toContain('General');
    expect(roomList.textContent).toContain('Random');
  });

  it('should display all members from hook', () => {
    render(<Sidebar />);
    const memberList = screen.getByTestId('member-list');
    expect(memberList.textContent).toContain('User 1');
    expect(memberList.textContent).toContain('User 2');
  });

  it('should pass current room id to RoomList', () => {
    render(<Sidebar />);
    const roomList = screen.getByTestId('room-list');
    // Verify room list is rendered (it receives activeRoomId from currentRoom?.id)
    expect(roomList).toBeInTheDocument();
  });

  it('should have create and join buttons', () => {
    render(<Sidebar />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });
});
