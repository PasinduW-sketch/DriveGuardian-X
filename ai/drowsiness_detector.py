import cv2
import numpy as np
import mediapipe as mp
from scipy.spatial import distance as dist
import time

class DrowsinessDetector:
    def __init__(self):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # Eye landmarks
        self.LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        self.RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        
        # Mouth landmarks for yawn detection
        self.MOUTH = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 146, 91, 181, 84, 17, 314, 405, 320, 307, 308, 310, 311, 375, 321, 405]
        
        self.EAR_THRESHOLD = 0.25
        self.MAR_THRESHOLD = 0.6
        self.CONSEC_FRAMES = 3
        
        self.eye_counter = 0
        self.mouth_counter = 0
        self.total_blinks = 0
        self.total_yawns = 0
        self.eye_closed = False
        self.mouth_open = False
        
        self.ear_history = []
        self.mar_history = []
        
    def get_landmark_coords(self, landmarks, idx, w, h):
        lm = landmarks.landmark[idx]
        return int(lm.x * w), int(lm.y * h)
    
    def calculate_ear(self, landmarks, eye_indices, w, h):
        points = [self.get_landmark_coords(landmarks, idx, w, h) for idx in eye_indices]
        
        # Vertical distances
        v1 = dist.euclidean(points[1], points[5])
        v2 = dist.euclidean(points[2], points[4])
        # Horizontal distance
        h_dist = dist.euclidean(points[0], points[3])
        
        if h_dist == 0:
            return 0
        
        ear = (v1 + v2) / (2.0 * h_dist)
        return ear
    
    def calculate_mar(self, landmarks, w, h):
        # Vertical distance
        top = landmarks.landmark[13]
        bottom = landmarks.landmark[14]
        vert = abs(top.y - bottom.y) * h
        
        # Horizontal distance
        left = landmarks.landmark[61]
        right = landmarks.landmark[291]
        horiz = abs(right.x - left.x) * w
        
        if horiz == 0:
            return 0
        
        mar = vert / horiz
        return mar
    
    def process_frame(self, frame):
        h, w = frame.shape[:2]
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(frame_rgb)
        
        output = {
            'ear': 0,
            'mar': 0,
            'drowsiness_score': 0,
            'blink_detected': False,
            'yawn_detected': False,
            'face_detected': False,
        }
        
        if results.multi_face_landmarks:
            landmarks = results.multi_face_landmarks[0]
            output['face_detected'] = True
            
            # Calculate EAR
            ear_left = self.calculate_ear(landmarks, self.LEFT_EYE, w, h)
            ear_right = self.calculate_ear(landmarks, self.RIGHT_EYE, w, h)
            ear = (ear_left + ear_right) / 2.0
            output['ear'] = round(ear, 3)
            
            # Track EAR history
            self.ear_history.append(ear)
            if len(self.ear_history) > 30:
                self.ear_history.pop(0)
            
            # Calculate MAR
            mar = self.calculate_mar(landmarks, w, h)
            output['mar'] = round(mar, 3)
            
            self.mar_history.append(mar)
            if len(self.mar_history) > 30:
                self.mar_history.pop(0)
            
            # Eye closure detection
            if ear < self.EAR_THRESHOLD:
                self.eye_counter += 1
                if self.eye_counter >= self.CONSEC_FRAMES:
                    if not self.eye_closed:
                        self.total_blinks += 1
                        self.eye_closed = True
                    output['blink_detected'] = True
                    
                    # Calculate drowsiness score based on how closed eyes are
                    closure_ratio = 1 - (ear / self.EAR_THRESHOLD)
                    output['drowsiness_score'] = min(100, int(closure_ratio * 100))
            else:
                self.eye_counter = 0
                self.eye_closed = False
            
            # Yawn detection
            if mar > self.MAR_THRESHOLD:
                self.mouth_counter += 1
                if self.mouth_counter >= self.CONSEC_FRAMES:
                    if not self.mouth_open:
                        self.total_yawns += 1
                        self.mouth_open = True
                    output['yawn_detected'] = True
            else:
                self.mouth_counter = 0
                self.mouth_open = False
        
        return output
    
    def get_stats(self):
        return {
            'total_blinks': self.total_blinks,
            'total_yawns': self.total_yawns,
            'avg_ear': round(np.mean(self.ear_history[-10:]), 3) if len(self.ear_history) >= 10 else 0,
            'avg_mar': round(np.mean(self.mar_history[-10:]), 3) if len(self.mar_history) >= 10 else 0,
        }
