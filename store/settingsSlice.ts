import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  darkMode: boolean;
}

const initialState: SettingsState = {
  darkMode: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    loadSettings: (_state, action: PayloadAction<SettingsState>) => action.payload,
  },
});

export const { toggleDarkMode, loadSettings } = settingsSlice.actions;
export default settingsSlice.reducer;
