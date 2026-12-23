import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App foundation smoke test', () => {
  it('renders the application heading', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Gugugaga 四象限任務管理/i }),
    ).toBeInTheDocument();
  });
});
