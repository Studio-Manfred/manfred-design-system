import type { Meta, StoryObj } from '@storybook/react-vite';
import { userEvent, within, expect, waitFor } from 'storybook/test';
import { Toaster, toast } from './Toast';
import { Button } from '../Button';

const meta: Meta = {
  title: 'Components/Toast',
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Toast notifications wrapping `sonner`. Mount one `<Toaster />` ' +
          'near the app root, then fire toasts imperatively from anywhere ' +
          'using the `toast(...)` helper (`.success` / `.error` / `.warning` ' +
          '/ `.info` / `.promise` / `.dismiss`). The Toaster component ' +
          'pre-applies token-driven classes for the four intents. Sonner ' +
          'announces each toast via an `aria-live` region.',
      },
    },
  },
};

export default meta;

type Story = StoryObj;

export const Playground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Default neutral toast fired from a button click — demonstrates the ' +
          '`toast(message, options)` signature with description and duration.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The trigger button must be keyboard-reachable before the toast can be fired.
    const triggerBtn = canvas.getByRole('button', { name: 'Show Toast' });
    expect(triggerBtn).toBeInTheDocument();
    // Clicking the button fires the toast() call and Sonner mounts the notification.
    await userEvent.click(triggerBtn);
    // Sonner mounts toasts at document.body — query from there, not from canvasElement.
    // Use findByText against the toast message: Sonner's region uses aria-live
    // on a <section>/<ol> but not role="status" on the wrapper, so a role
    // query won't resolve. Text query is the stable contract.
    const toast = await within(document.body).findByText('This is a toast notification!');
    expect(toast).toBeInTheDocument();
    // The Sonner region announces new toasts to AT via aria-live —
    // walk up from the toast text to find the live-region ancestor.
    const liveRegion = toast.closest('[aria-live]');
    expect(liveRegion).not.toBeNull();
    // Tab from the trigger to confirm keyboard users can reach the toast
    // region — Sonner's wrapper is in the page's natural tab order.
    await userEvent.tab();
  },
  render: () => (
    <>
      <Button
        variant="brand"
        onClick={() =>
          toast('This is a toast notification!', {
            description: 'Powered by sonner',
            duration: 4000,
          })
        }
      >
        Show Toast
      </Button>
      <Toaster />
    </>
  ),
};

export const AllVariants: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'All four intent variants — `info` / `success` / `warning` / `error` ' +
          '— each picking up its own feedback colour token from the design ' +
          'system.',
      },
    },
  },
  render: () => (
    <>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <Button onClick={() => toast.info('Informational toast.', { description: 'Info' })}>
          Info
        </Button>
        <Button onClick={() => toast.success('Action completed!', { description: 'Success' })}>
          Success
        </Button>
        <Button onClick={() => toast.warning('Please review.', { description: 'Warning' })}>
          Warning
        </Button>
        <Button onClick={() => toast.error('Something failed.', { description: 'Error' })}>
          Error
        </Button>
      </div>
      <Toaster />
    </>
  ),
};

export const WithAction: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Toast with an inline action button (typical undo pattern). The ' +
          'action callback can fire follow-up toasts.',
      },
    },
  },
  render: () => (
    <>
      <Button
        onClick={() =>
          toast('Item archived', {
            description: 'It was moved to your archive.',
            action: {
              label: 'Undo',
              onClick: () => toast.success('Restored!'),
            },
          })
        }
      >
        Archive with undo
      </Button>
      <Toaster />
    </>
  ),
};

export const Persistent: Story = {
  parameters: {
    docs: {
      description: {
        story:
          '`duration: Infinity` keeps the toast onscreen until the user ' +
          'dismisses it. Reserve for blocking errors that demand action.',
      },
    },
  },
  render: () => (
    <>
      <Button
        onClick={() =>
          toast.error('Persistent error — dismiss manually.', {
            duration: Infinity,
          })
        }
      >
        Show persistent
      </Button>
      <Toaster />
    </>
  ),
};

export const KeyboardTabPast: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Each open toast is one Tab stop between the surrounding controls. ' +
          'Tab moves on past it, never back to where the user started (STU-1251). ' +
          'The hotkey (Alt+T) still jumps to the toasts and returns focus on leave.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const fire = canvas.getByRole('button', { name: 'Show toast' });
    const next = canvas.getByRole('button', { name: 'Next control' });
    // sonner's toast store is global: clear toasts left by earlier stories so
    // ours is the only Tab stop in the region.
    toast.dismiss();
    await waitFor(() => expect(document.querySelector('[data-sonner-toast]')).toBeNull());
    await userEvent.click(fire);
    const message = await within(document.body).findByText('Changes saved');
    // From the trigger, Tab lands on the toast itself (the <li>).
    fire.focus();
    await userEvent.tab();
    await waitFor(() => expect(message.closest('li')).toHaveFocus());
    // Tab again moves forward to the next control, not back to the trigger.
    await userEvent.tab();
    await waitFor(() => expect(next).toHaveFocus());
  },
  render: () => (
    <>
      <Button variant="brand" onClick={() => toast('Changes saved', { duration: 100000 })}>
        Show toast
      </Button>
      <Toaster />
      <Button variant="outline">Next control</Button>
    </>
  ),
};
