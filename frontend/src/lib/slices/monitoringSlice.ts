import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface MonitoringState {
  currentSession: any | null;
  riskScore: number;
  riskLevel: string;
  driverStatus: string;
  emotion: string;
  emotionConfidence: number;
  attentionScore: number;
  location: { lat: number; lng: number } | null;
  isMonitoring: boolean;
}

const initialState: MonitoringState = {
  currentSession: null,
  riskScore: 0,
  riskLevel: 'safe',
  driverStatus: 'unknown',
  emotion: 'neutral',
  emotionConfidence: 0,
  attentionScore: 100,
  location: null,
  isMonitoring: false,
};

const monitoringSlice = createSlice({
  name: 'monitoring',
  initialState,
  reducers: {
    setSession(state, action) {
      state.currentSession = action.payload;
    },
    updateRiskScore(state, action: PayloadAction<{ score: number; level: string }>) {
      state.riskScore = action.payload.score;
      state.riskLevel = action.payload.level;
    },
    setDriverStatus(state, action: PayloadAction<string>) {
      state.driverStatus = action.payload;
    },
    setEmotion(state, action: PayloadAction<{ emotion: string; confidence: number }>) {
      state.emotion = action.payload.emotion;
      state.emotionConfidence = action.payload.confidence;
    },
    setAttentionScore(state, action: PayloadAction<number>) {
      state.attentionScore = action.payload;
    },
    setLocation(state, action: PayloadAction<{ lat: number; lng: number }>) {
      state.location = action.payload;
    },
    setMonitoring(state, action: PayloadAction<boolean>) {
      state.isMonitoring = action.payload;
    },
    resetMonitoring(state) {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setSession, updateRiskScore, setDriverStatus, setEmotion,
  setAttentionScore, setLocation, setMonitoring, resetMonitoring,
} = monitoringSlice.actions;
export default monitoringSlice.reducer;
