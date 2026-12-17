// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { SaveDialog } from './SaveDialog';
import type { Board } from '../../lib/types';

afterEach(() => cleanup());

const boards: Board[] = [
  {
    id: 'b1',
    title: 'Work Project',
    icon: 'briefcase',
    color: '#7C3AED',
    status: 'active',
    pinned: false,
    createdAt: '2026-12-17T00:00:00Z',
    updatedAt: '2026-12-17T00:00:00Z',
  },
];

describe('SaveDialog', () => {
  it('preserves user input while typing in textarea', () => {
    const { getByPlaceholderText } = render(
      <SaveDialog
        open={true}
        boards={boards}
        onClose={vi.fn()}
        onSaveRaw={vi.fn().mockResolvedValue({})}
        onCreateItem={vi.fn().mockResolvedValue({})}
        onNotify={vi.fn()}
      />,
    );

    const textarea = getByPlaceholderText(/https:\/\/\.\.\./) as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'https://example.com' } });
    expect(textarea.value).toBe('https://example.com');
  });

  it('keeps dialog open and preserves input when save fails (returns null)', async () => {
    const onClose = vi.fn();
    const onSaveRaw = vi.fn().mockResolvedValue(null);
    const { getByPlaceholderText, getByRole } = render(
      <SaveDialog
        open={true}
        boards={boards}
        onClose={onClose}
        onSaveRaw={onSaveRaw}
        onCreateItem={vi.fn()}
        onNotify={vi.fn()}
      />,
    );

    const textarea = getByPlaceholderText(/https:\/\/\.\.\./) as HTMLTextAreaElement;
    fireEvent.change(textarea, { target: { value: 'important note' } });
    fireEvent.click(getByRole('button', { name: 'บันทึก' }));

    await waitFor(() => expect(onSaveRaw).toHaveBeenCalled());
    expect(onClose).not.toHaveBeenCalled();
    expect(textarea.value).toBe('important note');
  });
});
