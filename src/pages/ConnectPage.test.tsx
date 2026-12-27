import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ConnectPage, ConnectGuide, ConsentPage } from './ConnectPage';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({ user: { email: 'demo@example.test' }, loading: false })
}));
vi.mock('@/context/ThemeContext', () => ({ useTheme: () => ({ theme: 'light', toggle: vi.fn() }) }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it('publishes the remote endpoint and CLI steps without fetching an account', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  render(<ConnectGuide theme="light" toggle={() => {}} />);
  for (const name of ['ChatGPT', 'Claude', 'Gemini CLI'])
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Copy MCP server URL' }));
  await screen.findByText('Copied');
  expect(writeText).toHaveBeenCalledWith('https://mesarva.com/mcp');
  expect(screen.getByText('gemini mcp add --transport http mesarva https://mesarva.com/mcp')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'How it works' }).getAttribute('href')).toBe('/#how');
  expect(screen.getByRole('link', { name: 'Connect AI' }).getAttribute('aria-current')).toBe('page');
  expect(screen.getByRole('link', { name: 'Get started' }).getAttribute('href')).toBe('/register');
  for (const [label, slug] of [
    ['ChatGPT setup and query walkthrough', 'connect-chatgpt'],
    ['Claude setup and query walkthrough', 'connect-claude'],
    ['Gemini CLI setup and query walkthrough', 'connect-gemini']
  ]) {
    const video = screen.getByLabelText(label) as HTMLVideoElement;
    expect(video.getAttribute('preload')).toBe('none');
    expect(video.getAttribute('poster')).toBe(`/demo/${slug}.jpg`);
    expect(video.querySelector('source')?.getAttribute('src')).toBe(`/demo/${slug}.mp4`);
    expect(video.querySelector('track')?.getAttribute('src')).toBe(`/demo/${slug}.vtt`);
    const movie = readFileSync(`public/demo/${slug}.mp4`);
    expect(movie.indexOf('moov')).toBeGreaterThan(-1);
    expect(movie.indexOf('moov')).toBeLessThan(movie.indexOf('mdat'));
    expect(movie.length).toBeLessThan(5 * 1024 * 1024);
    const poster = readFileSync(`public/demo/${slug}.jpg`);
    expect(poster[0]).toBe(0xff);
    expect(poster[1]).toBe(0xd8);
    expect(readFileSync(`public/demo/${slug}.vtt`, 'utf8')).toContain('WEBVTT');
  }
  expect(fetch).not.toHaveBeenCalled();
});
it('consent starts with read alone and removes chat when log is cleared', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          name: 'Claude',
          callback: 'https://claude.ai/api/mcp/auth_callback',
          offered: ['read', 'log', 'agents', 'chat'].map((id) => ({ id, description: 'Optional permission' }))
        })
      })
  );
  render(
    <MemoryRouter initialEntries={['/connect/approve?request=demo']}>
      <ConsentPage />
    </MemoryRouter>
  );
  await screen.findByText('Connect Claude?');
  const boxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
  expect(boxes.map((box) => box.checked)).toEqual([true, false, false, false]);
  fireEvent.click(boxes[3]);
  expect(boxes.map((box) => box.checked)).toEqual([true, true, false, true]);
  fireEvent.click(boxes[1]);
  expect(boxes.map((box) => box.checked)).toEqual([true, false, false, false]);
});
it('requires confirmation to disconnect and refreshes the signed-in list', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        connections: [{ name: 'Claude', id: 'test', issued: 100, expires: 1000, scopes: ['read'] }]
      })
    })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ connections: [] }) });
  vi.stubGlobal('fetch', fetch);
  render(<ConnectPage />);
  fireEvent.click(await screen.findByText('Disconnect'));
  expect(fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText('Confirm disconnect'));
  await waitFor(() => expect(screen.getByText('No assistants are connected.')).toBeTruthy());
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ disconnect: 'test' });
});
