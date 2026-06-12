import reducer, { addWater, removeWater, setDailyGoal } from '../store/waterSlice';

describe('waterSlice', () => {
  it('starts with empty logs and default goal', () => {
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.logs).toHaveLength(0);
    expect(state.dailyGoal).toBe(2000);
  });

  it('adds water for a new date', () => {
    const state = reducer(undefined, addWater({ date: '2024-01-01', amount: 250 }));
    expect(state.logs[0].amount).toBe(250);
  });

  it('accumulates water for the same date', () => {
    let state = reducer(undefined, addWater({ date: '2024-01-01', amount: 250 }));
    state = reducer(state, addWater({ date: '2024-01-01', amount: 350 }));
    expect(state.logs[0].amount).toBe(600);
  });

  it('removes water and does not go below 0', () => {
    let state = reducer(undefined, addWater({ date: '2024-01-01', amount: 200 }));
    state = reducer(state, removeWater({ date: '2024-01-01', amount: 500 }));
    expect(state.logs[0].amount).toBe(0);
  });

  it('sets daily goal', () => {
    const state = reducer(undefined, setDailyGoal(3000));
    expect(state.dailyGoal).toBe(3000);
  });
});
