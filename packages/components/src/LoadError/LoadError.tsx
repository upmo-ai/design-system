import type { ReactNode } from 'react';
import { Button } from '../Button/Button.tsx';
import { Icon } from '../icon/Icon.tsx';
import { StatusAlert } from '../StatusAlert/StatusAlert.tsx';

export interface LoadErrorProps {
  /** A short bold line above the message. */
  title?: ReactNode;
  /** What could not be loaded, in plain words ("Agents could not be loaded."). */
  children: ReactNode;
  /** Loads the data again. */
  onRetry: () => void;
  /** A retry is running: shows progress on the button and blocks a second press. */
  retrying?: boolean;
  className?: string;
}

/**
 * LoadError stands where data would be when it could not be loaded: what failed,
 * and a "Try again" button. It is a critical StatusAlert, so it is announced at
 * once. Keep it mounted with `retrying` while the retry runs.
 */
export function LoadError({ title, children, onRetry, retrying, className }: LoadErrorProps) {
  return (
    <StatusAlert
      tone="critical"
      title={title}
      className={className}
      actions={
        <Button
          type="button"
          size="xs"
          variant="default"
          loading={retrying}
          onClick={() => onRetry()}
          leftSection={<Icon concept="action.retry" size={14} />}
        >
          Try again
        </Button>
      }
    >
      {children}
    </StatusAlert>
  );
}
