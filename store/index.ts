import { configureStore } from '@reduxjs/toolkit';
import habitsReducer from './habitsSlice';
import tasksReducer from './tasksSlice';
import waterReducer from './waterSlice';
import settingsReducer from './settingsSlice';

export const store = configureStore({
  reducer: {
    habits: habitsReducer,
    tasks: tasksReducer,
    water: waterReducer,
    settings: settingsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
