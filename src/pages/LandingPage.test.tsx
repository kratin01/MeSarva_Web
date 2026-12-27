import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { LandingPage } from './LandingPage';
import { FeatureGuidePage } from './FeatureGuidePage';
import { FEATURE_GUIDES } from './featureGuides';

const toggle = vi.fn();
vi.mock('@/context/ThemeContext', () => ({ useTheme: () => ({ theme: 'light', toggle }) }));

afterEach(cleanup);

it('links to the encryption details and explains how records can be accessed', () => {
  const { container } = render(<MemoryRouter><LandingPage /></MemoryRouter>);
  const link = screen.getByRole('link', { name: 'Your chats and entries are encrypted' });
  const privacy = screen.getByRole('region', { name: 'How we protect your data' });
  expect(link.getAttribute('href')).toBe('#' + privacy.id);
  expect(screen.getByRole('link', { name: 'Data protection' }).getAttribute('href')).toBe('#' + privacy.id);
  expect(privacy.textContent).toContain('Other users can’t see your records');
  expect(privacy.textContent).toContain('before saving them');
  expect(privacy.textContent).toContain('stay off the admin dashboard');
  expect(privacy.textContent).toContain('encryption key separate');
  expect(privacy.textContent).not.toMatch(/AES-256-GCM|security investigations|AI provider/);
  const access = screen.getByRole('link', { name: 'Who can access my data?' });
  expect(access.getAttribute('href')).toBe('/privacy.html');
  const guide = readFileSync('public/privacy.html', 'utf8');
  expect(guide).toContain('security investigations');
  expect(guide).toContain('logs each request');
  expect(guide).toContain('AI provider may receive');
  expect(guide).toContain('AES-256-GCM');
  expect(guide).toContain('href="/#privacy"');
  expect(container.textContent + guide).not.toMatch(/end.to.end encrypted|totally encrypted|only you can read/i);
});

it('explains the app to signed-out visitors and points to sign up and sign in', () => {
  const { container } = render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
    'MeSarva Your AI life tracker'
  );
  expect(screen.getAllByRole('link', { name: 'Get started' })[0].getAttribute('href')).toBe('/register');
  expect(screen.getAllByRole('link', { name: 'Sign in' })[0].getAttribute('href')).toBe('/login');
  for (const label of ['How it works', 'Custom agents', 'Trackers', 'Privacy', 'Watch the demo']) {
    const target = screen.getByRole('link', { name: label }).getAttribute('href');
    expect(target?.startsWith('#')).toBe(true);
    expect(container.querySelector(target!)).toBeTruthy();
  }
  expect(screen.getByRole('link', { name: 'Connect AI' }).getAttribute('href')).toBe('/connect');
  expect(screen.getByRole('link', { name: 'Set up Connect AI' }).getAttribute('href')).toBe('/connect');
  expect(screen.getByRole('heading', { name: 'How it works' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Create your own tracker agent in seconds.' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'What you can track in MeSarva' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Common questions' })).toBeTruthy();
  expect(container.textContent).not.toMatch(/[\u2013\u2014]/);

  fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
  expect(toggle).toHaveBeenCalledOnce();
});

it('embeds a responsive, user-controlled film with a poster, captions and transcript', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);

  const video = screen.getByLabelText('MeSarva product demo') as HTMLVideoElement;
  expect(video.controls).toBe(true);
  expect(video.autoplay).toBe(false);
  expect(video.playsInline).toBe(true);
  expect(video.preload).toBe('none');
  expect(video.poster).toContain('/demo/mesarva-demo.jpg');
  expect(video.querySelector('source')?.getAttribute('src')).toBe('/demo/mesarva-demo.mp4');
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
  const movie = readFileSync('public/demo/mesarva-demo.mp4');
  expect(movie.subarray(4, 8).toString()).toBe('ftyp');
  expect(movie.indexOf('moov')).toBeLessThan(movie.indexOf('mdat'));
  expect(movie.length).toBeLessThan(5 * 1024 * 1024);
  const poster = readFileSync('public/demo/mesarva-demo.jpg');
  expect(poster.subarray(0, 3).toString('hex')).toBe('ffd8ff');
  const captions = readFileSync('public/demo/mesarva-demo.vtt', 'utf8');
  expect(captions.startsWith('WEBVTT')).toBe(true);
  expect(captions).toContain('01:08.000');
});

it('lets visitors switch between sample entries without signing in', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
  expect(screen.getByRole('button', { name: 'Lunch' }).getAttribute('aria-pressed')).toBe('true');
  expect(screen.getByText(/grilled chicken bowl/)).toBeTruthy();
  expect(screen.getByText('$14')).toBeTruthy();
  expect(screen.getByText('Grilled chicken bowl')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Auto & chai (Hinglish)' }));
  const question = screen.getByRole('button', { name: 'Aaj total kitna kharcha hua?' });
  fireEvent.click(question);
  expect(question.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText(/Aaj aapne total ₹120 kharch kiye/).hidden).toBe(false);
  expect(screen.getByText('₹80')).toBeTruthy();
  expect(screen.getByText('₹40')).toBeTruthy();
  expect(screen.queryByText('Grilled chicken bowl')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Reading' }));
  expect(screen.getByText('My reading tracker')).toBeTruthy();
  expect(screen.getByText(/You read 24 pages/).hidden).toBe(true);
  expect(screen.queryByText(/Aaj aapne total ₹120 kharch kiye/)).toBeNull();
  expect(screen.getByText('24 pages')).toBeTruthy();
  expect(screen.getByText('$6')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Lunch' }).getAttribute('aria-pressed')).toBe('false');
});

it('lets visitors preview custom tracker agent blueprints without signing in', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
  const preview = screen.getByLabelText('Custom agent preview');
  expect(within(preview).getByRole('button', { name: 'Workouts' }).getAttribute('aria-pressed')).toBe('true');
  expect(within(preview).getByText('Ran 5 km in 28 mins this morning.')).toBeTruthy();
  expect(within(preview).getByText('5 km')).toBeTruthy();
  fireEvent.click(within(preview).getByRole('button', { name: 'Hydration' }));
  expect(within(preview).getByRole('button', { name: 'Hydration' }).getAttribute('aria-pressed')).toBe('true');
  expect(within(preview).getByText('750 ml')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Build your first agent' }).getAttribute('href')).toBe('/register');
  expect(screen.getByRole('link', { name: 'Explore custom agent examples' }).getAttribute('href')).toBe('/custom-ai-trackers');
});

it('renders public SEO feature guides with interactive examples, FAQs and clean punctuation', () => {
  for (const guide of FEATURE_GUIDES) {
    const { container } = render(
      <MemoryRouter>
        <FeatureGuidePage slug={guide.slug} />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(guide.h1);
    expect(container.textContent).not.toMatch(/[\u2013\u2014]/);
    expect(screen.getByRole('heading', { name: 'Common questions' })).toBeTruthy();
    if (guide.examples.length > 1) {
      const second = guide.examples[1];
      fireEvent.click(screen.getByRole('button', { name: second.label }));
      expect(screen.getByText(second.message)).toBeTruthy();
      const qBtn = screen.getByRole('button', { name: second.question });
      fireEvent.click(qBtn);
      expect(qBtn.getAttribute('aria-expanded')).toBe('true');
      expect(screen.getByText(second.answer).hidden).toBe(false);
    }
    cleanup();
  }
});

it('ships the MeSarva wordmark, favicon and install icons referenced by the page', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>);
  const logo = screen.getByRole('link', { name: 'MeSarva home' });
  for (const suffix of ['', '-reverse']) {
    const path = '/brand/mesarva' + suffix + '.svg';
    expect(logo.querySelector('img[src="' + path + '"]')).toBeTruthy();
    expect(readFileSync('public' + path, 'utf8')).toContain('aria-label="MeSarva"');
  }
  const shell = readFileSync('index.html', 'utf8');
  expect(shell).toContain('/brand/mesarva-favicon.svg');
  const manifest = JSON.parse(readFileSync('public/manifest.json', 'utf8'));
  for (const { src, sizes } of manifest.icons) {
    const png = readFileSync('public' + src.split('?')[0]);
    expect(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20)).toBe(sizes);
  }
});
