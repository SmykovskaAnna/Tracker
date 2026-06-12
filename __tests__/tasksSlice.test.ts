import reducer, { addTask, toggleTask, deleteTask } from '../store/tasksSlice';

describe('tasksSlice', () => {
  it('starts with empty tasks', () => {
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.tasks).toHaveLength(0);
  });

  it('adds a task', () => {
    const state = reducer(undefined, addTask({ name: 'Buy groceries', date: '2024-01-01' }));
    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0].name).toBe('Buy groceries');
    expect(state.tasks[0].completed).toBe(false);
  });

  it('toggles a task completed', () => {
    let state = reducer(undefined, addTask({ name: 'Read', date: '2024-01-01' }));
    const id = state.tasks[0].id;
    state = reducer(state, toggleTask(id));
    expect(state.tasks[0].completed).toBe(true);
    state = reducer(state, toggleTask(id));
    expect(state.tasks[0].completed).toBe(false);
  });

  it('deletes a task', () => {
    let state = reducer(undefined, addTask({ name: 'Walk', date: '2024-01-01' }));
    const id = state.tasks[0].id;
    state = reducer(state, deleteTask(id));
    expect(state.tasks).toHaveLength(0);
  });
});
