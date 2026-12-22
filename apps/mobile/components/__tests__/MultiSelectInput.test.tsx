import { fireEvent, render, screen } from '@testing-library/react-native';
import { MultiSelectInput } from '../MultiSelectInput';

const renderInput = (selected: string[], onChange = jest.fn()) => {
  render(
    <MultiSelectInput
      placeholder="Pick genres"
      options={['Pop', 'Rock', 'R&B']}
      selected={selected}
      onChange={onChange}
    />,
  );
  return onChange;
};

describe('MultiSelectInput', () => {
  it('shows the placeholder while nothing is selected', () => {
    renderInput([]);

    expect(screen.getByText('Pick genres')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
  });

  it('shows the selected options instead of the placeholder', () => {
    renderInput(['Pop', 'Rock']);

    expect(screen.getByText('Pop, Rock')).toBeOnTheScreen();
    expect(screen.queryByText('Pick genres')).not.toBeOnTheScreen();
  });

  it('clears the selection on Reset', () => {
    const onChange = renderInput(['Pop']);

    fireEvent.press(screen.getByRole('button', { name: 'Reset' }));

    expect(onChange).toHaveBeenCalledWith([]);
  });
});
