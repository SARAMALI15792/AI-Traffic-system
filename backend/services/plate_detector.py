import cv2
import numpy as np
from dataclasses import dataclass
from typing import Optional, Tuple

@dataclass(frozen=True)
class PlateResult:
    """
    Dataclass to store the results of number plate detection.
    """
    success: bool
    image: Optional[np.ndarray] = None
    coordinates: Optional[Tuple[int, int, int, int]] = None

class PlateDetector:
    """
    Service for detecting vehicle number plates using OpenCV.
    """
    
    def detect(self, image: np.ndarray) -> PlateResult:
        """
        Processes an image to find the number plate.
        """
        try:
            # 1. Convert to grayscale
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # 2. Apply bilateral filter to reduce noise while keeping edges sharp
            gray = cv2.bilateralFilter(gray, 11, 17, 17)
            
            # 3. Edge detection
            edged = cv2.Canny(gray, 30, 200)
            
            # 4. Find contours
            contours, _ = cv2.findContours(edged.copy(), cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
            contours = sorted(contours, key=cv2.contourArea, reverse=True)[:10]
            
            screen_cnt = None
            for c in contours:
                # Approximate the contour
                peri = cv2.arcLength(c, True)
                approx = cv2.approxPolyDP(c, 0.018 * peri, True)
                
                # If our approximated contour has four points, we can assume we've found our screen
                if len(approx) == 4:
                    screen_cnt = approx
                    break
            
            if screen_cnt is None:
                return PlateResult(success=False)
            
            # Masking the part other than the number plate
            mask = np.zeros(gray.shape, np.uint8)
            cv2.drawContours(mask, [screen_cnt], 0, 255, -1)
            
            # Extracting the plate region
            (x, y, w, h) = cv2.boundingRect(screen_cnt)
            plate_image = image[y:y+h, x:x+w]
            
            return PlateResult(
                success=True,
                image=plate_image,
                coordinates=(x, y, w, h)
            )
            
        except Exception:
            return PlateResult(success=False)

plate_detector = PlateDetector()
