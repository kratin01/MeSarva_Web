import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { LandingPage } from './LandingPage';

const toggle = vi.fn();
vi.mock('@/context/ThemeContext', () => ({ useTheme: () => ({ theme: 'light', toggle }) }));

afterEach(cleanup);

it('links to the encryption details and explains how records can be accessed', () => {
  const { container } = render(<MemoryRouter><LandingPage /></MemoryRouter>);
  const link = screen.getByRole('link', { name: 'Your personal records are encrypted at rest' });
  const privacy = screen.getByRole('region', { name: 'How we protect your data' });
  expect(link.getAttribute('href')).toBe('#' + privacy.id);
  expect(screen.getByRole('link', { name: 'Data protection' }).getAttribute('href')).toBe('#' + privacy.id);
  expect(privacy.textContent).toContain('AES-256-GCM');
  const summary = screen.getByText('Who can read my data?');
  fireEvent.click(summary);
  expect(summary.closest('details')?.open).toBe(true);
  expect(privacy.textContent).toContain('server decrypts');
  expect(privacy.textContent).toContain('AI provider');
  expect(privacy.textContent).toContain('security investigations');
  expect(container.textContent).not.toMatch(/end.to.end encrypted|totally encrypted|only you can read/i);
});

it('explains the app to signed-out visitors and points to sign up and sign in', () => {
  const { container } = render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    'One message. Your day, logged.'
  );
  expect(screen.getAllByRole('link', { name: 'Get started' })[0].getAttribute('href')).toBe('/register');
  expect(screen.getAllByRole('link', { name: 'Sign in' })[0].getAttribute('href')).toBe('/login');
  for (const label of ['How it works', 'Privacy', 'Watch the demo']) {
    const target = screen.getByRole('link', { name: label }).getAttribute('href');
    expect(target?.startsWith('#')).toBe(true);
    expect(container.querySelector(target!)).toBeTruthy();
  }
  expect(screen.getByRole('heading', { name: 'How it works' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'What you can track in SaarthiOS' })).toBeTruthy();
  expect(container.textContent).not.toMatch(/[\u2013\u2014]/);

  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
  expect(toggle).toHaveBeenCalledOnce();
});

it('embeds a responsive, user-controlled film with a poster, captions and transcript', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);

  const video = screen.getByLabelText('SaarthiOS product demo') as HTMLVideoElement;
  expect(video.controls).toBe(true);
  expect(video.autoplay).toBe(false);
  expect(video.playsInline).toBe(true);
  expect(video.preload).toBe('none');
  expect(video.poster).toContain('/demo/saarthios-demo.jpg');
  expect(video.querySelector('source')?.getAttribute('src')).toBe('/demo/saarthios-demo.mp4');
  expect(video.querySelector('track')?.getAttribute('kind')).toBe('captions');
  expect(screen.getByText('Video transcript').closest('details')?.textContent).toContain('INR 250');
  expect(screen.getByText('Product demo · Sample data')).toBeTruthy();

  fireEvent.error(video.querySelector('source')!);
  expect(screen.getByRole('status').textContent).toContain('read the transcript');
  fireEvent.loadedData(video);
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getAllByRole('link', { name: 'Sign in' })[0]).toBeTruthy();
});

it('ships the actual movie, poster and timed captions', () => {
  const movie = readFileSync('public/demo/saarthios-demo.mp4');
  expect(movie.subarray(4, 8).toString()).toBe('ftyp');
  expect(movie.indexOf('moov')).toBeLessThan(movie.indexOf('mdat'));
  expect(movie.length).toBeLessThan(5 * 1024 * 1024);
  const poster = readFileSync('public/demo/saarthios-demo.jpg');
  expect(poster.subarray(0, 3).toString('hex')).toBe('ffd8ff');
  const captions = readFileSync('public/demo/saarthios-demo.vtt', 'utf8');
  expect(captions.startsWith('WEBVTT')).toBe(true);
  expect(captions).toContain('00:34.000');
});

it('lets visitors switch between sample entries without signing in', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
  expect(screen.getByRole('button', { name: 'Lunch' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText(/Lunch mein/)).toBeTruthy();
  expect(screen.getByText('₹150')).toBeTruthy();
  expect(screen.getByText('2 rotis and dal')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Auto and chai' }));
  expect(screen.getByText('₹80')).toBeTruthy();
  expect(screen.getByText('₹40')).toBeTruthy();
  expect(screen.queryByText('2 rotis and dal')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Reading' }));
  expect(screen.getByText('My reading tracker')).toBeTruthy();
  expect(screen.getByText('24 pages')).toBeTruthy();
  expect(screen.getByText('₹120')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Lunch' }).getAttribute('aria-pressed')).toBe('false');
});
