import os
import json
import cv2
import numpy as np
import base64
from io import BytesIO
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from PIL import Image
import time
import threading
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# Global state for monitoring
monitoring_state = {
    'active': False,
    'driver_id': None,
    'session_id': None,
    'risk_score': 0,
    'risk_level': 'safe',
    'drowsiness': 0,
    'yawning': 0,
    'head_nodding': 0,
    'phone_usage': 0,
    'distraction': 0,
    'emotion': 'neutral',
    'emotion_confidence': 0,
    'attention_score': 100,
    'eye_aspect_ratio': 0,
    'mouth_aspect_ratio': 0,
    'blink_count': 0,
    'yawn_count': 0,
    'head_drop_count': 0,
    'seat_belt': True,
    'face_detected': False,
    'driver_verified': False,
}

# Try to import AI modules - they'll work if dependencies are installed
try:
    from drowsiness_detector import DrowsinessDetector
    drowsiness_detector = DrowsinessDetector()
    logger.info("Drowsiness detector loaded")
except Exception as e:
    drowsiness_detector = None
    logger.warning(f"Drowsiness detector not available: {e}")

try:
    from emotion_detector import EmotionDetector
    emotion_detector = EmotionDetector()
    logger.info("Emotion detector loaded")
except Exception as e:
    emotion_detector = None
    logger.warning(f"Emotion detector not available: {e}")

try:
    from head_pose_estimator import HeadPoseEstimator
    head_pose_estimator = HeadPoseEstimator()
    logger.info("Head pose estimator loaded")
except Exception as e:
    head_pose_estimator = None
    logger.warning(f"Head pose estimator not available: {e}")


def calculate_risk_score(state):
    weights = {
        'drowsiness': 0.25,
        'yawning': 0.10,
        'head_nodding': 0.10,
        'phone_usage': 0.20,
        'distraction': 0.20,
        'emotion_state': 0.15,
    }
    
    emotion_risk = 0
    if state['emotion'] in ['angry', 'stressed']:
        emotion_risk = 70
    elif state['emotion'] in ['sad', 'fear']:
        emotion_risk = 50
    elif state['emotion'] in ['tired']:
        emotion_risk = 60
    elif state['emotion'] == 'neutral':
        emotion_risk = 20
    elif state['emotion'] == 'happy':
        emotion_risk = 10
    
    score = (
        state['drowsiness'] * weights['drowsiness'] +
        state['yawning'] * weights['yawning'] +
        state['head_nodding'] * weights['head_nodding'] +
        state['phone_usage'] * weights['phone_usage'] +
        state['distraction'] * weights['distraction'] +
        emotion_risk * weights['emotion_state']
    )
    
    score = min(round(score), 100)
    
    if score >= 90:
        level = 'critical'
    elif score >= 70:
        level = 'dangerous'
    elif score >= 50:
        level = 'warning'
    elif score >= 30:
        level = 'moderate'
    else:
        level = 'safe'
    
    return score, level


@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'modules': {
            'drowsiness': drowsiness_detector is not None,
            'emotion': emotion_detector is not None,
            'head_pose': head_pose_estimator is not None,
        }
    })


@app.route('/analyze', methods=['POST'])
def analyze_frame():
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
        
        image_data = base64.b64decode(data['image'])
        nparr = np.frombuffer(image_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        h, w = frame.shape[:2]
        
        results = {
            'drowsiness': {'score': 0, 'ear': 0, 'blink_detected': False},
            'yawning': {'score': 0, 'mar': 0, 'yawn_detected': False},
            'head_nod': {'score': 0, 'nod_detected': False},
            'emotion': {'emotion': 'neutral', 'confidence': 0},
            'distraction': {'score': 0, 'gaze': 'center', 'distracted': False},
            'face_detected': False,
        }
        
        # Process with MediaPipe
        try:
            import mediapipe as mp
            mp_face_mesh = mp.solutions.face_mesh
            face_mesh = mp_face_mesh.FaceMesh(
                static_image_mode=False,
                max_num_faces=1,
                min_detection_confidence=0.5,
                min_tracking_confidence=0.5
            )
            
            face_results = face_mesh.process(frame_rgb)
            
            if face_results.multi_face_landmarks:
                results['face_detected'] = True
                landmarks = face_results.multi_face_landmarks[0]
                
                # Eye Aspect Ratio (EAR)
                left_eye = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
                right_eye = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]
                
                def get_landmark_coords(landmarks, idx, w, h):
                    lm = landmarks.landmark[idx]
                    return int(lm.x * w), int(lm.y * h)
                
                def calculate_ear(landmarks, eye_indices, w, h):
                    points = [get_landmark_coords(landmarks, idx, w, h) for idx in eye_indices]
                    # Vertical distances
                    v1 = np.linalg.norm(np.array(points[1]) - np.array(points[5]))
                    v2 = np.linalg.norm(np.array(points[2]) - np.array(points[4]))
                    # Horizontal distance
                    h_dist = np.linalg.norm(np.array(points[0]) - np.array(points[3]))
                    if h_dist == 0:
                        return 0
                    return (v1 + v2) / (2.0 * h_dist)
                
                def calculate_mar(landmarks, w, h):
                    # Mouth landmarks
                    upper_lip = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291]
                    lower_lip = [146, 91, 181, 84, 17, 314, 405, 320, 307, 308, 310, 311, 375, 321, 405]
                    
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
                    return vert / horiz
                
                # Calculate EAR
                ear_left = calculate_ear(landmarks, left_eye, w, h)
                ear_right = calculate_ear(landmarks, right_eye, w, h)
                ear = (ear_left + ear_right) / 2.0
                results['drowsiness']['ear'] = round(ear, 3)
                
                EAR_THRESHOLD = 0.25
                if ear < EAR_THRESHOLD:
                    results['drowsiness']['blink_detected'] = True
                    results['drowsiness']['score'] = min(100, int((1 - ear / EAR_THRESHOLD) * 100))
                
                # Calculate MAR for yawning
                mar = calculate_mar(landmarks, w, h)
                results['yawning']['mar'] = round(mar, 3)
                
                MAR_THRESHOLD = 0.6
                if mar > MAR_THRESHOLD:
                    results['yawning']['yawn_detected'] = True
                    results['yawning']['score'] = min(100, int((mar / MAR_THRESHOLD) * 100))
                
                # Head pose estimation
                image_points = np.array([
                    get_landmark_coords(landmarks, 1, w, h),     # Nose tip
                    get_landmark_coords(landmarks, 33, w, h),    # Left eye left corner
                    get_landmark_coords(landmarks, 263, w, h),   # Right eye right corner
                    get_landmark_coords(landmarks, 61, w, h),    # Left mouth corner
                    get_landmark_coords(landmarks, 291, w, h),   # Right mouth corner
                    get_landmark_coords(landmarks, 199, w, h),   # Chin
                ], dtype=np.double)
                
                model_points = np.array([
                    (0.0, 0.0, 0.0),        # Nose tip
                    (-30.0, -30.0, -20.0),   # Left eye
                    (30.0, -30.0, -20.0),    # Right eye
                    (-30.0, 20.0, -30.0),    # Left mouth
                    (30.0, 20.0, -30.0),     # Right mouth
                    (0.0, -50.0, -50.0),     # Chin
                ])
                
                camera_matrix = np.array([
                    [w, 0, w/2],
                    [0, w, h/2],
                    [0, 0, 1]
                ], dtype=np.double)
                
                dist_coeffs = np.zeros((4, 1))
                
                success, rotation_vector, translation_vector = cv2.solvePnP(
                    model_points, image_points, camera_matrix, dist_coeffs
                )
                
                if success:
                    rmat, _ = cv2.Rodrigues(rotation_vector)
                    angles, _, _, _, _, _ = cv2.RQDecomp3x3(rmat)
                    
                    pitch, yaw, roll = angles[0], angles[1], angles[2]
                    
                    # Check head nod (pitch)
                    if pitch > 20:
                        results['head_nod']['nod_detected'] = True
                        results['head_nod']['score'] = min(100, int(pitch * 2))
                    
                    # Gaze direction (yaw)
                    if yaw < -15:
                        results['distraction']['gaze'] = 'left'
                        results['distraction']['distracted'] = True
                        results['distraction']['score'] = min(100, int(abs(yaw) * 2))
                    elif yaw > 15:
                        results['distraction']['gaze'] = 'right'
                        results['distraction']['distracted'] = True
                        results['distraction']['score'] = min(100, int(yaw * 2))
                    elif pitch < -20:
                        results['distraction']['gaze'] = 'down'
                        results['distraction']['distracted'] = True
                        results['distraction']['score'] = min(100, int(abs(pitch) * 2))
                    else:
                        results['distraction']['gaze'] = 'center'
                        results['distraction']['distracted'] = False
                        results['distraction']['score'] = 0
                
                # Simple emotion detection based on facial features
                # Mouth aspect ratio for smile detection
                smile_ratio = mar  # Using MAR inversely for smile
                if results['yawning']['yawn_detected']:
                    results['emotion']['emotion'] = 'tired'
                    results['emotion']['confidence'] = 80 + min(15, results['yawning']['score'] // 5)
                elif ear < EAR_THRESHOLD * 1.2:
                    results['emotion']['emotion'] = 'tired'
                    results['emotion']['confidence'] = 70
                elif results['distraction']['distracted']:
                    results['emotion']['emotion'] = 'stressed'
                    results['emotion']['confidence'] = 65
                else:
                    results['emotion']['emotion'] = 'neutral'
                    results['emotion']['confidence'] = 90
            
            face_mesh.close()
            
        except Exception as e:
            logger.error(f"MediaPipe processing error: {e}")
        
        # Update global state
        monitoring_state['drowsiness'] = results['drowsiness']['score']
        monitoring_state['yawning'] = results['yawning']['score']
        monitoring_state['head_nodding'] = results['head_nod']['score']
        monitoring_state['distraction'] = results['distraction']['score']
        monitoring_state['emotion'] = results['emotion']['emotion']
        monitoring_state['emotion_confidence'] = results['emotion']['confidence']
        monitoring_state['eye_aspect_ratio'] = results['drowsiness']['ear']
        monitoring_state['mouth_aspect_ratio'] = results['yawning']['mar']
        monitoring_state['face_detected'] = results['face_detected']
        
        # Adjust attention score
        attention_loss = (
            results['drowsiness']['score'] * 0.4 +
            results['yawning']['score'] * 0.1 +
            results['head_nod']['score'] * 0.15 +
            results['distraction']['score'] * 0.35
        )
        monitoring_state['attention_score'] = max(0, 100 - attention_loss)
        
        # Calculate overall risk score
        score, level = calculate_risk_score(monitoring_state)
        monitoring_state['risk_score'] = score
        monitoring_state['risk_level'] = level
        
        return jsonify({
            'risk_score': score,
            'risk_level': level,
            'attention_score': monitoring_state['attention_score'],
            'drowsiness': results['drowsiness'],
            'yawning': results['yawning'],
            'head_nod': results['head_nod'],
            'emotion': results['emotion'],
            'distraction': results['distraction'],
            'face_detected': results['face_detected'],
            'ear': round(ear, 3) if 'ear' in dir() else 0,
            'mar': round(mar, 3) if 'mar' in dir() else 0,
        })
        
    except Exception as e:
        logger.error(f"Analysis error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/monitoring/start', methods=['POST'])
def start_monitoring():
    data = request.json or {}
    monitoring_state['active'] = True
    monitoring_state['driver_id'] = data.get('driver_id')
    monitoring_state['session_id'] = data.get('session_id')
    monitoring_state['risk_score'] = 0
    monitoring_state['risk_level'] = 'safe'
    logger.info(f"Monitoring started for driver: {data.get('driver_id')}")
    return jsonify({'status': 'started', 'state': monitoring_state})


@app.route('/monitoring/stop', methods=['POST'])
def stop_monitoring():
    monitoring_state['active'] = False
    logger.info("Monitoring stopped")
    return jsonify({'status': 'stopped'})


@app.route('/monitoring/state', methods=['GET'])
def get_monitoring_state():
    return jsonify(monitoring_state)


@app.route('/risk/calculate', methods=['POST'])
def calculate_risk():
    data = request.json
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    score, level = calculate_risk_score({
        'drowsiness': data.get('drowsiness', 0),
        'yawning': data.get('yawning', 0),
        'head_nodding': data.get('head_nodding', 0),
        'phone_usage': data.get('phone_usage', 0),
        'distraction': data.get('distraction', 0),
        'emotion': data.get('emotion', 'neutral'),
    })
    
    return jsonify({'score': score, 'level': level})


@app.route('/detect/phone', methods=['POST'])
def detect_phone():
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
        
        image_data = base64.b64decode(data['image'])
        nparr = np.frombuffer(image_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        h, w = frame.shape[:2]
        phone_detected = False
        confidence = 0.0
        bbox = None
        
        # Try YOLO-based detection via OpenCV DNN
        try:
            net = cv2.dnn.readNetFromDarknet('models/yolov4.cfg', 'models/yolov4.weights')
            net.setPreferableBackend(cv2.dnn.DNN_BACKEND_OPENCV)
            net.setPreferableTarget(cv2.dnn.DNN_TARGET_CPU)
            
            blob = cv2.dnn.blobFromImage(frame, 1/255.0, (416, 416), swapRB=True, crop=False)
            net.setInput(blob)
            
            layer_names = net.getLayerNames()
            output_layers = [layer_names[i - 1] for i in net.getUnconnectedOutLayers()]
            
            detections = net.forward(output_layers)
            
            for detection in detections:
                scores = detection[5:]
                class_id = np.argmax(scores)
                conf = scores[class_id]
                
                if conf > 0.5 and class_id == 67:  # COCO class 67 = cell phone
                    phone_detected = True
                    confidence = float(conf)
                    center_x = int(detection[0] * w)
                    center_y = int(detection[1] * h)
                    bw = int(detection[2] * w)
                    bh = int(detection[3] * h)
                    x = int(center_x - bw / 2)
                    y = int(center_y - bh / 2)
                    bbox = [x, y, bw, bh]
                    break
                    
        except Exception as e:
            logger.warning(f"YOLO detection error (may need model files): {e}")
            
            # Fallback: simple color/shape detection for phone
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            blurred = cv2.GaussianBlur(gray, (5, 5), 0)
            edges = cv2.Canny(blurred, 50, 150)
            
            contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            for contour in contours:
                area = cv2.contourArea(contour)
                if area > 1000:
                    x, y, bw, bh = cv2.boundingRect(contour)
                    aspect_ratio = bw / bh if bh > 0 else 0
                    # Phone-like aspect ratio (0.4 - 0.7 for portrait)
                    if 0.4 < aspect_ratio < 0.7 and bw < w * 0.3 and bh < h * 0.5:
                        phone_detected = True
                        confidence = 0.6
                        bbox = [x, y, bw, bh]
                        break
        
        monitoring_state['phone_usage'] = 80 if phone_detected else 0
        
        return jsonify({
            'phone_detected': phone_detected,
            'confidence': confidence,
            'bbox': bbox,
        })
        
    except Exception as e:
        logger.error(f"Phone detection error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/detect/seatbelt', methods=['POST'])
def detect_seatbelt():
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
        
        image_data = base64.b64decode(data['image'])
        nparr = np.frombuffer(image_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        # Seat belt detection via edge detection and line detection
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        
        lines = cv2.HoughLinesP(edges, 1, np.pi/180, 100, minLineLength=100, maxLineGap=50)
        
        seatbelt_detected = False
        if lines is not None:
            # Look for diagonal lines across the chest area
            h, w = frame.shape[:2]
            chest_region = (int(w*0.2), int(h*0.3), int(w*0.6), int(h*0.4))
            
            diagonal_count = 0
            for line in lines:
                x1, y1, x2, y2 = line[0]
                # Check if line is in chest region
                if (chest_region[0] < x1 < chest_region[0] + chest_region[2] and
                    chest_region[1] < y1 < chest_region[1] + chest_region[3]):
                    angle = abs(np.degrees(np.arctan2(y2 - y1, x2 - x1)))
                    # Diagonal lines (30-60 degrees) suggest seatbelt
                    if 30 < angle < 60:
                        diagonal_count += 1
            
            seatbelt_detected = diagonal_count > 2
        
        monitoring_state['seat_belt'] = seatbelt_detected
        
        return jsonify({
            'seatbelt_detected': seatbelt_detected,
        })
        
    except Exception as e:
        logger.error(f"Seatbelt detection error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/detect/face', methods=['POST'])
def detect_face():
    try:
        data = request.json
        if not data or 'image' not in data:
            return jsonify({'error': 'No image provided'}), 400
        
        image_data = base64.b64decode(data['image'])
        nparr = np.frombuffer(image_data, np.uint8)
        frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if frame is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)
        
        face_detected = len(faces) > 0
        monitoring_state['face_detected'] = face_detected
        
        face_data = []
        for (x, y, w, h) in faces:
            face_data.append({'bbox': [int(x), int(y), int(w), int(h)]})
        
        return jsonify({
            'face_detected': face_detected,
            'faces': face_data,
            'count': len(faces),
        })
        
    except Exception as e:
        logger.error(f"Face detection error: {e}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
