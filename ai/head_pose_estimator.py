import cv2
import numpy as np
import mediapipe as mp

class HeadPoseEstimator:
    def __init__(self):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # 3D model points
        self.model_points = np.array([
            (0.0, 0.0, 0.0),        # Nose tip
            (0.0, -330.0, -65.0),   # Chin
            (-225.0, 170.0, -135.0), # Left eye left corner
            (225.0, 170.0, -135.0),  # Right eye right corner
            (-150.0, -150.0, -125.0), # Left mouth corner
            (150.0, -150.0, -125.0)  # Right mouth corner
        ])
        
        # Head nod detection
        self.nod_threshold = 20  # degrees
        self.nod_history = []
        self.nod_counter = 0
        self.total_nods = 0
        self.is_nodding = False
    
    def estimate_pose(self, frame):
        h, w = frame.shape[:2]
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(frame_rgb)
        
        output = {
            'pitch': 0,
            'yaw': 0,
            'roll': 0,
            'nod_detected': False,
            'gaze_direction': 'center',
            'face_detected': False,
        }
        
        if results.multi_face_landmarks:
            landmarks = results.multi_face_landmarks[0]
            output['face_detected'] = True
            
            # Get 2D image points
            image_points = np.array([
                self._get_lm_coords(landmarks, 1, w, h),     # Nose tip
                self._get_lm_coords(landmarks, 199, w, h),   # Chin
                self._get_lm_coords(landmarks, 33, w, h),    # Left eye left corner
                self._get_lm_coords(landmarks, 263, w, h),   # Right eye right corner
                self._get_lm_coords(landmarks, 61, w, h),    # Left mouth corner
                self._get_lm_coords(landmarks, 291, w, h),   # Right mouth corner
            ], dtype=np.double)
            
            # Camera matrix
            camera_matrix = np.array([
                [w, 0, w/2],
                [0, w, h/2],
                [0, 0, 1]
            ], dtype=np.double)
            
            dist_coeffs = np.zeros((4, 1))
            
            success, rotation_vector, translation_vector = cv2.solvePnP(
                self.model_points, image_points, camera_matrix, dist_coeffs,
                flags=cv2.SOLVEPNP_ITERATIVE
            )
            
            if success:
                # Get rotation matrix
                rmat, _ = cv2.Rodrigues(rotation_vector)
                
                # Decompose to Euler angles
                angles, _, _, _, _, _ = cv2.RQDecomp3x3(rmat)
                
                pitch, yaw, roll = angles[0], angles[1], angles[2]
                output['pitch'] = round(pitch, 2)
                output['yaw'] = round(yaw, 2)
                output['roll'] = round(roll, 2)
                
                # Head nod detection (pitch)
                self.nod_history.append(pitch)
                if len(self.nod_history) > 10:
                    self.nod_history.pop(0)
                
                if pitch > self.nod_threshold:
                    self.nod_counter += 1
                    if self.nod_counter >= 3 and not self.is_nodding:
                        self.total_nods += 1
                        self.is_nodding = True
                        output['nod_detected'] = True
                else:
                    self.nod_counter = max(0, self.nod_counter - 1)
                    if self.nod_counter == 0:
                        self.is_nodding = False
                
                # Gaze direction based on yaw
                if yaw < -15:
                    output['gaze_direction'] = 'left'
                elif yaw > 15:
                    output['gaze_direction'] = 'right'
                elif pitch < -20:
                    output['gaze_direction'] = 'down'
                else:
                    output['gaze_direction'] = 'center'
        
        return output
    
    def _get_lm_coords(self, landmarks, idx, w, h):
        lm = landmarks.landmark[idx]
        return [lm.x * w, lm.y * h]
    
    def get_stats(self):
        return {
            'total_nods': self.total_nods,
            'current_nodding': self.is_nodding,
        }
