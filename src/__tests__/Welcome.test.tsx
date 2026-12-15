import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Welcome from '@/components/Welcome';

describe('Welcome', () => {
  it('offers a way in and mentions the brand', () => {
    render(<Welcome />);
    expect(screen.getByRole('heading', { level: 1, name: 'Lunara' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Empezar' })).toHaveAttribute('href', '/auth/login');
  });
});
