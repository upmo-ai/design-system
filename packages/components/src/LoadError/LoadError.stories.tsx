import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stack } from '@mantine/core';
import { LoadError } from './LoadError.tsx';

const meta: Meta<typeof LoadError> = {
  title: 'Compositions/LoadError',
  component: LoadError,
  args: { children: 'Agents could not be loaded.', onRetry: () => {} },
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof LoadError>;

export const Playground: Story = {};

const states: Story['render'] = () => (
  <Stack maw={560}>
    <LoadError onRetry={() => {}}>Approvals could not be loaded.</LoadError>
    <LoadError title="Home could not be loaded" onRetry={() => {}}>
      Your tasks are safe. Check the connection to your server.
    </LoadError>
    <LoadError retrying onRetry={() => {}}>
      Agents could not be loaded.
    </LoadError>
  </Stack>
);

export const States: Story = { render: states };
export const Dark: Story = { render: states, globals: { theme: 'dark' } };
export const HighContrast: Story = { render: states, globals: { theme: 'hc' } };
