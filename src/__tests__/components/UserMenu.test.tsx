import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UserMenu } from '../../components/user/UserMenu';

// Mock UserAvatar component
vi.mock('../../components/user/UserAvatar', () => ({
  UserAvatar: ({ username }: any) => <div data-testid="user-avatar">{username}</div>,
}));

describe('UserMenu Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockHandlers = {
    onProfile: vi.fn(),
    onSettings: vi.fn(),
    onLogout: vi.fn(),
  };

  it('should render username in button', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );
    const button = screen.getByRole('button', { name: /testuser/i });
    expect(button).toBeInTheDocument();
  });

  it('should render user avatar', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );
    expect(screen.getByTestId('user-avatar')).toBeInTheDocument();
  });

  it('should toggle menu when button is clicked', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(screen.getByText('Profile')).toBeInTheDocument();

    fireEvent.click(button);
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
  });

  it('should display Profile option', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    expect(screen.getByText('Profile')).toBeInTheDocument();
  });

  it('should display Settings option', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should display Logout option', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('should call onProfile when Profile is clicked', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    const profileBtn = screen.getByText('Profile');
    fireEvent.click(profileBtn);

    expect(mockHandlers.onProfile).toHaveBeenCalled();
  });

  it('should call onSettings when Settings is clicked', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    const settingsBtn = screen.getByText('Settings');
    fireEvent.click(settingsBtn);

    expect(mockHandlers.onSettings).toHaveBeenCalled();
  });

  it('should call onLogout when Logout is clicked', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    const logoutBtn = screen.getByText('Logout');
    fireEvent.click(logoutBtn);

    expect(mockHandlers.onLogout).toHaveBeenCalled();
  });

  it('should close menu after clicking Profile', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);
    expect(screen.getByText('Profile')).toBeInTheDocument();

    const profileBtn = screen.getByText('Profile');
    fireEvent.click(profileBtn);
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
  });

  it('should close menu after clicking Settings', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    const settingsBtn = screen.getByText('Settings');
    fireEvent.click(settingsBtn);
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
  });

  it('should close menu after clicking Logout', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });
    fireEvent.click(button);

    const logoutBtn = screen.getByText('Logout');
    fireEvent.click(logoutBtn);
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
  });

  it('should handle multiple opens and closes', () => {
    render(
      <UserMenu
        username="testuser"
        {...mockHandlers}
      />
    );

    const button = screen.getByRole('button', { name: /testuser/i });

    fireEvent.click(button);
    expect(screen.getByText('Profile')).toBeInTheDocument();

    fireEvent.click(button);
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });
});
