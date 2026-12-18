import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SymptomLogger from '@/components/SymptomLogger';

const button = (name: string) => screen.getByRole('button', { name });

describe('SymptomLogger', () => {
  it('keeps one mood and several pains', async () => {
    const onSave = vi.fn();
    render(<SymptomLogger onSave={onSave} />);
    await userEvent.click(button('Bien'));
    await userEvent.click(button('Mal'));
    await userEvent.click(button('Cólicos'));
    await userEvent.click(button('Cabeza'));
    await userEvent.click(button('Guardar'));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ moods: ['sad'], symptoms: ['cramps', 'headache'] }),
    );
  });

  it('never erases what the screen does not show', async () => {
    const onSave = vi.fn();
    render(
      <SymptomLogger
        onSave={onSave}
        initialData={{
          flow: 'heavy',
          energy: 5,
          notes: 'nota',
          moods: ['anxious', 'happy'],
          symptoms: ['acne'],
        }}
      />,
    );
    await userEvent.click(button('Bien')); // unselect the only visible mood
    await userEvent.click(button('Guardar'));

    expect(onSave).toHaveBeenCalledWith({
      flow: 'heavy',
      energy: 5,
      notes: 'nota',
      moods: ['anxious'],
      symptoms: ['acne'],
    });
  });
});
