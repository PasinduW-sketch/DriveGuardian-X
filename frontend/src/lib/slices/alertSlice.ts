import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AlertState {
  alerts: any[];
  unreadCount: number;
  latestAlert: any | null;
}

const initialState: AlertState = {
  alerts: [],
  unreadCount: 0,
  latestAlert: null,
};

const alertSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    addAlert(state, action) {
      state.alerts.unshift(action.payload);
      if (!action.payload.read) state.unreadCount++;
      state.latestAlert = action.payload;
    },
    setAlerts(state, action) {
      state.alerts = action.payload;
      state.unreadCount = action.payload.filter((a: any) => !a.read).length;
    },
    markAsRead(state, action: PayloadAction<string>) {
      const alert = state.alerts.find((a) => a.id === action.payload);
      if (alert && !alert.read) {
        alert.read = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },
    clearLatestAlert(state) {
      state.latestAlert = null;
    },
  },
});

export const { addAlert, setAlerts, markAsRead, clearLatestAlert } = alertSlice.actions;
export default alertSlice.reducer;
