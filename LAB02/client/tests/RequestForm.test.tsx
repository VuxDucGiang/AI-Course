import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RequestForm } from '../src/components/RequestForm';

describe('RequestForm', () => {
  it('renders create form inputs and submit button', () => {
    render(<RequestForm editingRequest={null} onSubmit={vi.fn()} onCancelEdit={vi.fn()} />);

    expect(screen.getByPlaceholderText('e.g., Broken ceiling light')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g., A-302')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit request/i })).toBeInTheDocument();
  });

  it('shows validation error when title is empty', () => {
    const onSubmit = vi.fn();
    render(<RequestForm editingRequest={null} onSubmit={onSubmit} onCancelEdit={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('e.g., A-302'), { target: { value: 'A-101' } });
    fireEvent.click(screen.getByRole('button', { name: /submit request/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Title is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows validation error when room is empty', () => {
    const onSubmit = vi.fn();
    render(<RequestForm editingRequest={null} onSubmit={onSubmit} onCancelEdit={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('e.g., Broken ceiling light'), {
      target: { value: 'AC broken' },
    });
    fireEvent.click(screen.getByRole('button', { name: /submit request/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Room is required');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with trimmed values and clears form on create', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<RequestForm editingRequest={null} onSubmit={onSubmit} onCancelEdit={vi.fn()} />);

    const titleInput = screen.getByPlaceholderText('e.g., Broken ceiling light');
    const roomInput = screen.getByPlaceholderText('e.g., A-302');

    fireEvent.change(titleInput, { target: { value: '  Leaky pipe  ' } });
    fireEvent.change(roomInput, { target: { value: '  B-205  ' } });
    fireEvent.click(screen.getByRole('button', { name: /submit request/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        title: 'Leaky pipe',
        room: 'B-205',
        description: '',
      });
    });

    expect(titleInput).toHaveValue('');
    expect(roomInput).toHaveValue('');
  });
});
