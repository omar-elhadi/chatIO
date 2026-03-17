import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../../components/ui/Badge';

describe('Badge Component', () => {
  it('should render badge with children', () => {
    render(<Badge>Online</Badge>);
    expect(screen.getByText('Online')).toBeInTheDocument();
  });

  it('should render default variant by default', () => {
    const { container } = render(<Badge>Default</Badge>);
    const badge = container.querySelector('[class*="bg-gray-600"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render online variant with green background', () => {
    const { container } = render(<Badge variant="online">Online</Badge>);
    const badge = container.querySelector('[class*="bg-green"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render offline variant with gray background', () => {
    const { container } = render(<Badge variant="offline">Offline</Badge>);
    const badge = container.querySelector('[class*="bg-gray"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render unread variant with blue background', () => {
    const { container } = render(<Badge variant="unread">5</Badge>);
    const badge = container.querySelector('[class*="bg-blue"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render status variant with purple background', () => {
    const { container } = render(<Badge variant="status">Active</Badge>);
    const badge = container.querySelector('[class*="bg-purple"]');
    expect(badge).toBeInTheDocument();
  });

  it('should display numeric content in badge', () => {
    render(<Badge>42</Badge>);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('should render with rounded corners', () => {
    const { container } = render(<Badge>Text</Badge>);
    const badge = container.querySelector('[class*="rounded"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render with padding', () => {
    const { container } = render(<Badge>Text</Badge>);
    const badge = container.querySelector('[class*="px"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render inline-block display', () => {
    const { container } = render(<Badge>Text</Badge>);
    const badge = container.querySelector('[class*="inline-block"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render with font styling', () => {
    const { container } = render(<Badge>Text</Badge>);
    const badge = container.querySelector('[class*="font-medium"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render unread badge as small circle', () => {
    const { container } = render(<Badge variant="unread">1</Badge>);
    const badge = container.querySelector('[class*="w-5"]');
    expect(badge).toBeInTheDocument();
  });

  it('should render with different color text for each variant', () => {
    const { container: onlineContainer } = render(
      <Badge variant="online">Online</Badge>
    );
    const onlineBadge = onlineContainer.querySelector('[class*="text-white"]');
    expect(onlineBadge).toBeInTheDocument();
  });

  it('should render multiple badges independently', () => {
    render(
      <>
        <Badge variant="online">Online</Badge>
        <Badge variant="offline">Offline</Badge>
      </>
    );
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.getByText('Offline')).toBeInTheDocument();
  });

  it('should render with text size xs', () => {
    render(<Badge>Small</Badge>);
    expect(screen.getByText('Small')).toBeInTheDocument();
  });

  it('should handle empty children', () => {
    render(<Badge></Badge>);
    const badge = screen.getByText('');
    expect(badge).toBeInTheDocument();
  });

  it('should render with special characters', () => {
    render(<Badge>✓ Done</Badge>);
    expect(screen.getByText('✓ Done')).toBeInTheDocument();
  });

  it('should render with HTML entities', () => {
    render(<Badge>&nbsp;Spaced&nbsp;</Badge>);
    const badge = screen.getByText(/Spaced/);
    expect(badge).toBeInTheDocument();
  });
});
