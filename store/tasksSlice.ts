import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Task {
  id: string;
  name: string;
  date: string; // "YYYY-MM-DD"- due date
  dueTime?: string; // "HH:MM"- optional due time
  completed: boolean;
  createdAt: string;
}

interface TasksState {
  tasks: Task[];
}

const initialState: TasksState = {
  tasks: [],
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    addTask: (
      state,
      action: PayloadAction<{ name: string; date: string; dueTime?: string }>,
    ) => {
      state.tasks.push({
        id: Date.now().toString(),
        name: action.payload.name,
        date: action.payload.date,
        dueTime: action.payload.dueTime,
        completed: false,
        createdAt: new Date().toISOString(),
      });
    },
    toggleTask: (state, action: PayloadAction<string>) => {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (task) task.completed = !task.completed;
    },
    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
    loadTasks: (_state, action: PayloadAction<TasksState>) => {
      return action.payload;
    },
  },
});

export const { addTask, toggleTask, deleteTask, loadTasks } =
  tasksSlice.actions;
export default tasksSlice.reducer;
