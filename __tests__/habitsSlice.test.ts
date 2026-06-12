import reducer, {
  addHabit,
  editHabit,
  deleteHabit,
  toggleCompletion,
  setUserName,
} from '../store/habitsSlice';

const defaultHabit = {
  id: 'test-1',
  name: 'Run',
  description: 'Morning run',
  color: '#7C3AED',
  emoji: '🏃',
  reminderEnabled: false,
  reminderTime: '08:00',
};

describe('habitsSlice', () => {
  it('starts with empty habits', () => {
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.habits).toHaveLength(0);
  });

  it('adds a habit', () => {
    const state = reducer(undefined, addHabit(defaultHabit));
    expect(state.habits).toHaveLength(1);
    expect(state.habits[0].name).toBe('Run');
    expect(state.habits[0].completions).toEqual([]);
  });

  it('deletes a habit by id', () => {
    let state = reducer(undefined, addHabit(defaultHabit));
    const id = state.habits[0].id;
    state = reducer(state, deleteHabit(id));
    expect(state.habits).toHaveLength(0);
  });

  it('edits a habit name', () => {
    let state = reducer(undefined, addHabit(defaultHabit));
    const id = state.habits[0].id;
    state = reducer(state, editHabit({ id, name: 'Swim' }));
    expect(state.habits[0].name).toBe('Swim');
  });

  it('toggles completion on and off', () => {
    let state = reducer(undefined, addHabit(defaultHabit));
    const id = state.habits[0].id;

    state = reducer(state, toggleCompletion({ habitId: id, date: '2024-01-01' }));
    expect(state.habits[0].completions).toContain('2024-01-01');

    state = reducer(state, toggleCompletion({ habitId: id, date: '2024-01-01' }));
    expect(state.habits[0].completions).not.toContain('2024-01-01');
  });

  it('sets user name', () => {
    const state = reducer(undefined, setUserName('Anna'));
    expect(state.userName).toBe('Anna');
  });
});
