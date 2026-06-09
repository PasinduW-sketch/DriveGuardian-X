import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import monitoringReducer from './slices/monitoringSlice';
import alertReducer from './slices/alertSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    monitoring: monitoringReducer,
    alerts: alertReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
