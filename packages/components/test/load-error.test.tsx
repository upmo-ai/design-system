import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LoadError } from '../src/index.ts';
import { renderThemed } from './render.tsx';

describe('LoadError', () => {
  it('announces what failed at once and retries on press', () => {
    const onRetry = vi.fn();
    renderThemed(
      <LoadError title="Home could not be loaded" onRetry={onRetry}>
        Check the connection to your server.
      </LoadError>,
    );
    expect(screen.getByRole('alert', { name: 'Home could not be loaded' })).toHaveTextContent('Check the connection');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledExactlyOnceWith();
  });

  it('keeps the message and blocks a second press while retrying', () => {
    const onRetry = vi.fn();
    renderThemed(
      <LoadError retrying onRetry={onRetry}>
        Agents could not be loaded.
      </LoadError>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Agents could not be loaded.');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).not.toHaveBeenCalled();
  });
});
