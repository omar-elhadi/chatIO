import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Modal } from '../../components/ui/Modal';

describe('Modal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockOnClose = vi.fn();

  it('should render modal when isOpen is true', () => {
    render(
      <Modal
        isOpen={true}
        title="Test Modal"
        onClose={mockOnClose}
      >
        <p>Modal content</p>
      </Modal>
    );

    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('should not render modal when isOpen is false', () => {
    render(
      <Modal
        isOpen={false}
        title="Test Modal"
        onClose={mockOnClose}
      >
        <p>Modal content</p>
      </Modal>
    );

    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
  });

  it('should display modal title', () => {
    render(
      <Modal
        isOpen={true}
        title="My Modal Title"
        onClose={mockOnClose}
      >
        <p>Content</p>
      </Modal>
    );

    expect(screen.getByText('My Modal Title')).toBeInTheDocument();
  });

  it('should display modal children content', () => {
    render(
      <Modal
        isOpen={true}
        title="Modal"
        onClose={mockOnClose}
      >
        <div>Custom content inside modal</div>
      </Modal>
    );

    expect(screen.getByText('Custom content inside modal')).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    render(
      <Modal
        isOpen={true}
        title="Modal"
        onClose={mockOnClose}
      >
        <p>Content</p>
      </Modal>
    );

    const closeButton = screen.getByText('✕');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('should have close button in modal header', () => {
    render(
      <Modal
        isOpen={true}
        title="Modal"
        onClose={mockOnClose}
      >
        <p>Content</p>
      </Modal>
    );

    expect(screen.getByText('✕')).toBeInTheDocument();
  });

  it('should render multiple children elements', () => {
    render(
      <Modal
        isOpen={true}
        title="Modal"
        onClose={mockOnClose}
      >
        <p>Line 1</p>
        <p>Line 2</p>
        <p>Line 3</p>
      </Modal>
    );

    expect(screen.getByText('Line 1')).toBeInTheDocument();
    expect(screen.getByText('Line 2')).toBeInTheDocument();
    expect(screen.getByText('Line 3')).toBeInTheDocument();
  });

  it('should render form content inside modal', () => {
    render(
      <Modal
        isOpen={true}
        title="Form Modal"
        onClose={mockOnClose}
      >
        <form>
          <input placeholder="Email" />
          <input type="password" placeholder="Password" />
          <button type="submit">Submit Form</button>
        </form>
      </Modal>
    );

    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByText('Submit Form')).toBeInTheDocument();
  });

  it('should display modal with dark background overlay', () => {
    const { container } = render(
      <Modal
        isOpen={true}
        title="Modal"
        onClose={mockOnClose}
      >
        <p>Content</p>
      </Modal>
    );

    const overlay = container.querySelector('[class*="bg-black"]');
    expect(overlay).toBeInTheDocument();
  });

  it('should toggle visibility when isOpen prop changes', () => {
    const { rerender } = render(
      <Modal
        isOpen={false}
        title="Modal"
        onClose={mockOnClose}
      >
        <p>Content</p>
      </Modal>
    );

    expect(screen.queryByText('Modal')).not.toBeInTheDocument();

    rerender(
      <Modal
        isOpen={true}
        title="Modal"
        onClose={mockOnClose}
      >
        <p>Content</p>
      </Modal>
    );

    expect(screen.getByText('Modal')).toBeInTheDocument();
  });

  it('should handle form submission inside modal', () => {
    const mockSubmit = vi.fn();

    render(
      <Modal
        isOpen={true}
        title="Form Modal"
        onClose={mockOnClose}
      >
        <form onSubmit={mockSubmit}>
          <input placeholder="Name" />
          <button type="submit">Submit</button>
        </form>
      </Modal>
    );

    const submitButton = screen.getByText('Submit');
    fireEvent.click(submitButton);

    expect(mockSubmit).toHaveBeenCalled();
  });

  it('should render modal content correctly', () => {
    render(
      <Modal
        isOpen={true}
        title="Test"
        onClose={mockOnClose}
      >
        <div className="test-class">Test content</div>
      </Modal>
    );

    const content = screen.getByText('Test content');
    expect(content).toHaveClass('test-class');
  });
});
