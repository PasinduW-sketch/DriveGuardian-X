import cv2
import numpy as np
import mediapipe as mp

class EmotionDetector:
    def __init__(self):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        self.emotions = {
            'angry': {'score': 0},
            'disgust': {'score': 0},
            'fear': {'score': 0},
            'happy': {'score': 0},
            'sad': {'score': 0},
            'surprise': {'score': 0},
            'neutral': {'score': 0},
            'tired': {'score': 0},
            'stressed': {'score': 0},
        }
        
        # Feature thresholds
        self.EYE_OPEN_THRESHOLD = 0.25
        self.MOUTH_OPEN_THRESHOLD = 0.6
        self.EYEBROW_RAISE_THRESHOLD = 0.1
    
    def calculate_eye_aspect_ratio(self, landmarks, w, h):
        left_eye = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
        right_eye = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
        
        def ear_for_eye(eye_indices):
            points = []
            for idx in eye_indices:
                lm = landmarks.landmark[idx]
                points.append((lm.x * w, lm.y * h))
            
            v1 = np.linalg.norm(np.array(points[1]) - np.array(points[5]))
            v2 = np.linalg.norm(np.array(points[2]) - np.array(points[4]))
            h_dist = np.linalg.norm(np.array(points[0]) - np.array(points[3]))
            
            if h_dist == 0:
                return 0
            return (v1 + v2) / (2.0 * h_dist)
        
        left_ear = ear_for_eye(left_eye)
        right_ear = ear_for_eye(right_eye)
        return (left_ear + right_ear) / 2.0
    
    def calculate_mouth_aspect_ratio(self, landmarks, w, h):
        # Inner mouth landmarks
        top_lip = landmarks.landmark[13]
        bottom_lip = landmarks.landmark[14]
        left_mouth = landmarks.landmark[61]
        right_mouth = landmarks.landmark[291]
        
        vert = abs(top_lip.y - bottom_lip.y) * h
        horiz = abs(right_mouth.x - left_mouth.x) * w
        
        if horiz == 0:
            return 0
        return vert / horiz
    
    def calculate_eyebrow_position(self, landmarks, w, h):
        # Left eyebrow center (landmark 105, 66)
        left_brow_y = (landmarks.landmark[105].y + landmarks.landmark[66].y) / 2
        # Left eye top
        left_eye_y = landmarks.landmark[159].y
        
        return abs(left_brow_y - left_eye_y)
    
    def detect_emotion(self, frame):
        h, w = frame.shape[:2]
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(frame_rgb)
        
        output = {
            'emotion': 'neutral',
            'confidence': 0,
            'scores': {},
            'face_detected': False,
        }
        
        if results.multi_face_landmarks:
            landmarks = results.multi_face_landmarks[0]
            output['face_detected'] = True
            
            ear = self.calculate_eye_aspect_ratio(landmarks, w, h)
            mar = self.calculate_mouth_aspect_ratio(landmarks, w, h)
            brow_pos = self.calculate_eyebrow_position(landmarks, w, h)
            
            scores = {}
            
            # Tired detection
            if ear < self.EYE_OPEN_THRESHOLD:
                scores['tired'] = min(100, int((1 - ear / self.EYE_OPEN_THRESHOLD) * 100))
            else:
                scores['tired'] = max(0, 100 - int(ear / 0.4 * 100))
            
            # Surprise detection (high MAR, raised brows)
            if mar > self.MOUTH_OPEN_THRESHOLD and brow_pos > self.EYEBROW_RAISE_THRESHOLD:
                scores['surprise'] = min(100, int(mar * 100))
            else:
                scores['surprise'] = 10
            
            # Happy detection (moderate smile, raised brows)
            if 0.3 < mar < self.MOUTH_OPEN_THRESHOLD and brow_pos > 0.05:
                scores['happy'] = min(100, int(mar * 80 + 20))
            else:
                scores['happy'] = max(0, int(20 - mar * 30))
            
            # Sad detection (drooping brows)
            if brow_pos < 0.03 and ear < 0.3:
                scores['sad'] = min(100, 80 - int(ear * 100))
            else:
                scores['sad'] = 10
            
            # Stressed detection (furrowed brows, rapid movement indicators)
            if ear < 0.3 and brow_pos < 0.04:
                scores['stressed'] = min(100, int((0.3 - ear) * 200 + (0.04 - brow_pos) * 500))
            else:
                scores['stressed'] = max(0, int(30 - ear * 50))
            
            # Angry detection (narrowed eyes, low brow position)
            if ear < 0.28 and brow_pos < 0.03:
                scores['angry'] = min(100, int((0.28 - ear) * 300 + (0.03 - brow_pos) * 500))
            else:
                scores['angry'] = max(0, int(15 - ear * 30))
            
            # Fear detection (wide eyes, slightly open mouth)
            if ear > 0.3 and 0.3 < mar < 0.5 and brow_pos > 0.06:
                scores['fear'] = min(100, int(ear * 100 + mar * 50))
            else:
                scores['fear'] = 10
            
            # Neutral
            all_scores = list(scores.values())
            avg_other = sum(v for k, v in scores.items() if k != 'neutral') / max(1, len(scores) - 1)
            scores['neutral'] = max(0, 100 - avg_other)
            
            # Find dominant emotion
            dominant = max(scores.items(), key=lambda x: x[1])
            output['emotion'] = dominant[0]
            output['confidence'] = dominant[1]
            output['scores'] = scores
        
        return output
