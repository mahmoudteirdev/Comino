import { Profiler } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Toast } from '@/components/shell/Toast';
import { CaminoProvider, useCamino, useCaminoActions } from './store';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function Actions() {
  const { set, showToast } = useCaminoActions();
  return (
    <>
      <button onClick={() => showToast('Saved')}>toast</button>
      <button onClick={() => set({ tab: 'map' })}>tab</button>
    </>
  );
}

function Tab() {
  return <p>{useCamino().state.tab}</p>;
}

it('re-renders only what reads the thing that changed', () => {
  const actions = vi.fn();
  const tab = vi.fn();
  render(
    <CaminoProvider>
      <Profiler id="actions" onRender={actions}>
        <Actions />
      </Profiler>
      <Profiler id="tab" onRender={tab}>
        <Tab />
      </Profiler>
      <Toast />
    </CaminoProvider>
  );
  actions.mockClear();
  tab.mockClear();

  fireEvent.click(screen.getByText('toast'));
  expect(screen.getByRole('status')).toHaveTextContent('Saved');
  act(() => vi.advanceTimersByTime(3000));
  expect(screen.queryByRole('status')).toBeNull();
  expect(actions).not.toHaveBeenCalled();
  expect(tab).not.toHaveBeenCalled();

  fireEvent.click(screen.getByText('tab'));
  expect(screen.getByText('map')).toBeInTheDocument();
  expect(actions).not.toHaveBeenCalled();
});

it('dismisses the toast on click', () => {
  render(
    <CaminoProvider>
      <Actions />
      <Toast />
    </CaminoProvider>
  );
  fireEvent.click(screen.getByText('toast'));
  fireEvent.click(screen.getByRole('status'));
  expect(screen.queryByRole('status')).toBeNull();
});
