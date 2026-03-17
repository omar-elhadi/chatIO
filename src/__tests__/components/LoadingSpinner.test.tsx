import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

describe('LoadingSpinner Component', () => {
  it('should render spinner with default message', () => {
    render(<LoadingSpinner />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should render spinner with custom message', () => {
    render(<LoadingSpinner message="Please wait..." />);
    expect(screen.getByText('Please wait...')).toBeInTheDocument();
  });

  it('should render spinner without message when message is empty', () => {
    render(<LoadingSpinner message="" />);
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('should render small size spinner', () => {
    const { container } = render(<LoadingSpinner size="small" />);
    const spinner = container.querySelector('[class*="w-8"]');
    expect(spinner).toBeInTheDocument();
  });

  it('should render medium size spinner by default', () => {
    const { container } = render(<LoadingSpinner />);
    const spinner = container.querySelector('[class*="w-12"]');
    expect(spinner).toBeInTheDocument();
  });

  it('should render large size spinner', () => {
    const { container } = render(<LoadingSpinner size="large" />);
    const spinner = container.querySelector('[class*="w-16"]');
    expect(spinner).toBeInTheDocument();
  });

  it('should have rotating animation', () => {
    const { container } = render(<LoadingSpinner />);
    const spinner = container.querySelector('[class*="animate-spin"]');
    expect(spinner).toBeInTheDocument();
  });

  it('should render spinner flexbox layout', () => {
    const { container } = render(<LoadingSpinner />);
    const container_el = container.querySelector('[class*="flex-col"]');
    expect(container_el).toBeInTheDocument();
  });

  it('should render spinner with centered items', () => {
    const { container } = render(<LoadingSpinner />);
    const centered = container.querySelector('[class*="items-center"]');
    expect(centered).toBeInTheDocument();
  });

  it('should render different messages at different times', () => {
    const { rerender } = render(<LoadingSpinner message="Loading..." />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();

    rerender(<LoadingSpinner message="Almost done..." />);
    expect(screen.getByText('Almost done...')).toBeInTheDocument();
  });

  it('should render with border styling for spinner', () => {
    const { container } = render(<LoadingSpinner />);
    const spinner = container.querySelector('[class*="border-4"]');
    expect(spinner).toBeInTheDocument();
  });

  it('should render gap between spinner and message', () => {
    const { container } = render(<LoadingSpinner message="Loading..." />);
    const wrapper = container.querySelector('[class*="gap-4"]');
    expect(wrapper).toBeInTheDocument();
  });
});
