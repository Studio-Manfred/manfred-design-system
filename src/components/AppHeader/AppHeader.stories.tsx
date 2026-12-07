import type { Meta, StoryObj } from '@storybook/react-vite';
import { within, userEvent, expect, waitFor } from 'storybook/test';
import { AppHeader } from './AppHeader';
import { SearchBar } from '../SearchBar';
import { Button } from '../Button';
import { Kbd } from '../Kbd';
import { NotificationBell } from '../NotificationBell';

const meta: Meta<typeof AppHeader> = {
  title: 'Components/AppHeader',
  component: AppHeader,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Opinionated, configurable application header. Renders a single ' +
          '<header> landmark with logo + appName, structured navItems (or ' +
          'a nav-slot escape hatch), search slot, actions slot, typed user ' +
          'block, and a built-in theme toggle. Below mobileBreakpoint, ' +
          'nav + search + actions + user + theme toggle collapse into a ' +
          'right-side Sheet drawer.',
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof AppHeader>;

const NAV = [
  { label: 'Home', href: '#home' },
  { label: 'Boards', href: '#boards', active: true },
  { label: 'Information', href: '#info' },
  { label: 'Blog', href: '#blog' },
  { label: 'Dashboard', href: '#dashboard' },
];

const NAV_WITH_DROPDOWN = [
  {
    label: 'Products',
    items: [
      { label: 'Alpha', href: '#p/alpha' },
      { label: 'Beta', href: '#p/beta' },
    ],
  },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
];

const SPA_NAV = [
  { label: 'Home', as: 'button' as const, active: true, onClick: () => {} },
  { label: 'Boards', as: 'button' as const, onClick: () => {} },
  { label: 'Information', as: 'button' as const, onClick: () => {} },
];

export const Default: Story = {
  name: 'Default (sandbox)',
  args: {
    appName: 'Intranet',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('banner', { name: 'Primary' })).toBeInTheDocument();
  },
};

export const WithFlatNav: Story = {
  name: 'With flat nav (intranet)',
  args: {
    appName: 'Intranet',
    navItems: NAV,
    search: <SearchBar size="sm" placeholder="Search..." trailing={<Kbd keys={['⌘', 'K']} />} />,
    themeToggle: true,
    user: { name: 'Jens Wedin', avatarUrl: undefined, onSignOut: () => {} },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const active = canvas.getByRole('link', { name: 'Boards' });
    expect(active).toHaveAttribute('aria-current', 'page');
  },
};

export const WithDropdownNav: Story = {
  name: 'With dropdown nav',
  args: {
    navItems: NAV_WITH_DROPDOWN,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('button', { name: 'Products' })).toBeInTheDocument();
  },
};

export const WithNavSlot: Story = {
  name: 'With custom nav slot',
  args: {
    nav: (
      <nav aria-label="Custom router nav">
        <a href="#custom" style={{ marginRight: 12 }}>Custom 1</a>
        <a href="#custom2">Custom 2</a>
      </nav>
    ),
  },
};

export const BrandTone: Story = {
  name: 'Brand tone (landing)',
  args: {
    tone: 'brand',
    actions: <Button variant="inverse">Get in touch</Button>,
  },
};

export const DarkTone: Story = {
  name: 'Dark tone (always-dark)',
  args: {
    tone: 'dark',
    navItems: NAV,
    themeToggle: false,
  },
};

export const WithThemeToggle: Story = {
  name: 'With theme toggle',
  args: {
    appName: 'Dashboard',
    themeToggle: true,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: /switch to (light|dark) mode/i });
    expect(btn).toBeInTheDocument();
    const initialLabel = btn.getAttribute('aria-label');
    await userEvent.click(btn);
    const after = canvas.getByRole('button', { name: /switch to (light|dark) mode/i });
    expect(after.getAttribute('aria-label')).not.toBe(initialLabel);
  },
};

export const WithUserMenu: Story = {
  name: 'With typed user (email + sign-out)',
  args: {
    navItems: [
      { label: 'Dashboard', href: '#d' },
      { label: 'Admin', href: '#admin', active: true },
    ],
    themeToggle: true,
    user: { email: 'jens@studiomanfred.com', onSignOut: () => {} },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(canvas.getByText('jens@studiomanfred.com')).toBeInTheDocument();
  },
};

export const PlainTextTitle: Story = {
  name: 'Plain-text app title (no logo)',
  args: {
    logo: null,
    appName: 'Manfred Analytics',
    user: { onSignOut: () => {} },
  },
};

export const Monogram: Story = {
  name: 'Monogram logo (narrow surfaces)',
  args: {
    logo: 'monogram',
    appName: 'Intranet',
    navItems: NAV,
    themeToggle: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Switch to the monogram via `logo="monogram"` when the wordmark + appName ' +
          'combination would crowd the header on narrow surfaces.',
      },
    },
  },
};

export const MobileDrawer: Story = {
  name: 'Mobile drawer (small viewport)',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
  args: {
    appName: 'Intranet',
    navItems: NAV,
    themeToggle: true,
    user: { name: 'Jens', onSignOut: () => {} },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Open menu' });
    await userEvent.click(trigger);
    // Sheet renders in a portal — search the whole document.
    const dialog = await within(document.body).findByRole('dialog');
    expect(dialog).toBeInTheDocument();
  },
};

export const SpaNav: Story = {
  name: 'SPA button nav (onClick)',
  args: {
    appName: 'Intranet',
    navItems: SPA_NAV,
    themeToggle: 'cycle',
    user: { name: 'Jens Wedin', onSignOut: () => {} },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // The active item carries aria-current even though it is a <button>.
    const active = canvas.getByRole('button', { name: 'Home' });
    expect(active).toHaveAttribute('aria-current', 'page');

    // STU-886: Tailwind v4's preflight gives <button> cursor: default, so the
    // DS base layer restores a pointer on enabled buttons.
    const cursor = (el: Element) => getComputedStyle(el).cursor;
    for (const name of ['Home', 'Boards', 'Information', 'Sign out']) {
      expect(cursor(canvas.getByRole('button', { name }))).toBe('pointer');
    }
    expect(cursor(canvas.getByRole('button', { name: /theme:/i }))).toBe('pointer');

    // Disabled buttons keep the default cursor.
    const disabled = document.createElement('button');
    disabled.disabled = true;
    canvasElement.appendChild(disabled);
    try {
      expect(cursor(disabled)).toBe('default');
    } finally {
      disabled.remove();
    }
  },
};

export const ThemeCycle: Story = {
  name: 'Theme cycle (light/dark/system)',
  args: {
    appName: 'Intranet',
    themeToggle: 'cycle',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const btn = canvas.getByRole('button', { name: /theme:/i });
    const before = btn.getAttribute('aria-label');
    await userEvent.click(btn);
    const after = canvas.getByRole('button', { name: /theme:/i });
    expect(after.getAttribute('aria-label')).not.toBe(before);
  },
};

export const ProfileAvatar: Story = {
  name: 'Clickable profile avatar',
  args: {
    appName: 'Intranet',
    navItems: NAV,
    user: {
      name: 'Jens Wedin',
      avatarLabel: 'Edit your profile',
      onAvatarClick: () => {},
      onSignOut: () => {},
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const avatar = canvas.getByRole('button', { name: 'JW, Edit your profile' });
    expect(avatar).toBeInTheDocument();
    expect(getComputedStyle(avatar).cursor).toBe('pointer'); // STU-886
  },
};

export const SpaNavMobile: Story = {
  name: 'SPA nav — drawer closes on tap (mobile)',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
  args: {
    appName: 'Intranet',
    navItems: SPA_NAV,
    themeToggle: 'cycle',
    user: { name: 'Jens Wedin', onSignOut: () => {} },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Open the drawer (the desktop cluster is display:none at this viewport).
    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }));
    const body = within(document.body);
    expect(await body.findByRole('dialog')).toBeInTheDocument();
    // Tapping a SPA (onClick) nav item must close the controlled Sheet —
    // there's no navigation to unmount it.
    const drawerHome = (await body.findAllByRole('button', { name: 'Home' })).find((el) =>
      el.className.includes('w-full'),
    );
    expect(drawerHome).toBeTruthy();
    await userEvent.click(drawerHome!);
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
  },
};

const BELL = (
  <NotificationBell
    items={[
      { id: '1', title: 'Moa commented on “Q4 plan”', timestamp: new Date(Date.now() - 300_000), href: '#c1' },
      { id: '2', title: 'Board archived', timestamp: '2h ago', read: true },
    ]}
    onMarkAllRead={() => {}}
  />
);

export const WithNotificationBell: Story = {
  name: 'With notification bell (pinnedActions)',
  parameters: {
    docs: {
      description: {
        story:
          'Place `NotificationBell` in `pinnedActions`: it renders after `actions` and ' +
          'before the user block on desktop, and stays in the bar next to the ' +
          'hamburger on mobile instead of collapsing into the drawer. Use `actions` ' +
          'for content that may collapse.',
      },
    },
  },
  args: {
    appName: 'Intranet',
    navItems: NAV,
    themeToggle: 'cycle',
    pinnedActions: BELL,
    user: {
      name: 'Jens Wedin',
      email: 'jens@studiomanfred.com',
      signOutLabel: 'Log out',
      onSignOut: () => {},
      themeInMenu: true,
      menuItems: [{ label: 'Profile', icon: 'settings', onSelect: () => {} }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // With the STU-1001 account menu: bell sits before the avatar menu; theme is in the menu.
    expect(canvas.getByRole('button', { name: 'JW, Account menu for Jens Wedin' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
    expect(canvas.queryByRole('button', { name: /theme:/i })).not.toBeInTheDocument();
    const bell = canvas.getByRole('button', { name: 'Notifications, 1 unread' });
    await userEvent.click(bell);
    expect(await within(document.body).findByRole('dialog', { name: 'Notifications' })).toBeInTheDocument();
  },
};

export const WithNotificationBellMobile: Story = {
  name: 'With notification bell — pinned on mobile (320px)',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
  args: {
    appName: 'Intranet',
    navItems: NAV,
    themeToggle: 'cycle',
    pinnedActions: BELL,
    user: {
      name: 'Jens Wedin',
      email: 'jens@studiomanfred.com',
      signOutLabel: 'Log out',
      onSignOut: () => {},
      themeInMenu: true,
      menuItems: [{ label: 'Profile', icon: 'settings', onSelect: () => {} }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header = canvas.getByRole('banner');
    const bell = canvas.getByRole('button', { name: 'Notifications, 1 unread' });
    const hamburger = canvas.getByRole('button', { name: 'Open menu' });
    // The bell stays visible in the bar next to the hamburger.
    expect(bell).toBeVisible();
    expect(hamburger).toBeVisible();
    // No horizontal overflow at 320px: everything fits inside the header.
    // Geometry needs the Tailwind utilities, which Storybook + Chromatic load
    // but the vitest browser runner does not generate (its bar is unstyled,
    // far taller than h-14) — so only measure once the bar is laid out.
    const h = header.getBoundingClientRect();
    if (h.height <= 57) {
      expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth);
      const b = bell.getBoundingClientRect();
      const m = hamburger.getBoundingClientRect();
      expect(b.right).toBeLessThanOrEqual(m.left);
      expect(m.right).toBeLessThanOrEqual(h.right);
    }
    // Keyboard: the bell is reachable and opens its panel.
    bell.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await within(document.body).findByRole('dialog', { name: 'Notifications' });
    expect(bell).toHaveAttribute('aria-expanded', 'true');
    // The bell is not repeated inside the drawer.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    await userEvent.click(hamburger);
    const drawer = await within(document.body).findByRole('dialog', { name: 'Menu' });
    expect(within(drawer).queryByRole('button', { name: /notifications/i })).not.toBeInTheDocument();
    // The account-menu items render as a plain list in the drawer.
    const account = within(drawer).getByRole('group', { name: 'Account' });
    expect(within(account).getByRole('button', { name: 'Profile' })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  },
};

export const AccountMenu: Story = {
  name: 'Account menu (avatar opens a user menu)',
  parameters: {
    docs: {
      description: {
        story:
          'Set `user.menuItems` to turn the avatar into a menu button (STU-1001). ' +
          'The menu shows the name/email, the items, a separator, then sign-out ' +
          '(from `onSignOut` / `signOutLabel`). The sign-out button leaves the bar. ' +
          '`user.themeInMenu` moves the `themeToggle` control into the menu. ' +
          'Keyboard: Enter / Space / ArrowDown open (ArrowUp opens on the last item), ' +
          'arrows + Home / End move, Esc and Tab close and return focus to the avatar.',
      },
    },
  },
  args: {
    appName: 'Intranet',
    navItems: SPA_NAV,
    themeToggle: 'cycle',
    user: {
      name: 'Jens Wedin',
      email: 'jens@studiomanfred.com',
      signOutLabel: 'Log out',
      onSignOut: () => {},
      avatarActive: true,
      themeInMenu: true,
      menuItems: [{ label: 'Profile', icon: 'settings', active: true, onSelect: () => {} }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(document.body);
    // Log out is no longer a bar button; the theme control moved into the menu.
    expect(canvas.queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument();
    expect(canvas.queryByRole('button', { name: /theme:/i })).not.toBeInTheDocument();

    const trigger = canvas.getByRole('button', { name: 'JW, Account menu for Jens Wedin' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Keyboard open → first item focused.
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const menu = await body.findByRole('menu', { name: 'JW, Account menu for Jens Wedin' });
    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((i) => i.textContent)).toEqual(['Profile', 'Theme: System', 'Log out']);
    await waitFor(() => expect(items[0]).toHaveFocus());
    expect(items[0]).toHaveAttribute('aria-current', 'page');

    // Arrow / Home / End roving focus with wrap.
    await userEvent.keyboard('{ArrowDown}');
    expect(items[1]).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(items[2]).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(items[0]).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(items[0]).toHaveFocus();

    // Esc closes and returns focus to the avatar.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    // Reopen with Enter; Tab closes.
    await userEvent.keyboard('{Enter}');
    await body.findByRole('menu');
    await userEvent.keyboard('{Tab}');
    await waitFor(() => expect(body.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());

    // Leave it open so the snapshot + axe cover the open menu.
    await userEvent.click(trigger);
    await body.findByRole('menu');
  },
};

export const AccountMenuMobile: Story = {
  name: 'Account menu — drawer list (mobile)',
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
  args: {
    appName: 'Intranet',
    navItems: SPA_NAV,
    themeToggle: 'cycle',
    user: {
      name: 'Jens Wedin',
      email: 'jens@studiomanfred.com',
      signOutLabel: 'Log out',
      onSignOut: () => {},
      menuItems: [{ label: 'Profile', icon: 'settings', onSelect: () => {} }],
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open menu' }));
    const body = within(document.body);
    const drawer = await body.findByRole('dialog');
    // No nested menu in the drawer — the items are a plain list.
    expect(within(drawer).queryByRole('menu')).not.toBeInTheDocument();
    const group = within(drawer).getByRole('group', { name: 'Account' });
    expect(within(group).getByRole('button', { name: 'Profile' })).toBeInTheDocument();
    expect(within(drawer).getByRole('button', { name: 'Log out' })).toBeInTheDocument();
  },
};
