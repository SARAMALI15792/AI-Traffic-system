import pytesseract
import cv2
import numpy as np
import re
from dataclasses import dataclass
from typing import Optional

@dataclass(frozen=True)
class OCRResult:
    """
    Dataclass to store the results of OCR processing.
    """
    success: bool
    text: Optional[str] = None
    confidence: float = 0.0

class OCRService:
    """
    Service for extracting text from license plate images using Tesseract OCR.
    """
    
    def __init__(self):
        # On Windows, you might need to point to the tesseract executable
        # pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
        pass
        
    def read_plate(self, plate_image: np.ndarray) -> OCRResult:
        """
        Reads characters from a license plate image.
        """
        try:
            # 1. Preprocessing for better OCR
            # Convert to grayscale if not already
            if len(plate_image.shape) == 3:
                gray = cv2.cvtColor(plate_image, cv2.COLOR_BGR2GRAY)
            else:
                gray = plate_image
                
            # Resize image to improve OCR accuracy
            gray = cv2.resize(gray, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            
            # Thresholding to get a binary image
            # Using Otsu's thresholding
            _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            
            # 2. Perform OCR
            # config='--psm 8' tells Tesseract to treat the image as a single word
            text = pytesseract.image_to_string(
                thresh, 
                config='--psm 8 --oem 3 -c tessedit_char_whitelist=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
            )
            
            # 3. Clean and validate text
            clean_text = re.sub(r'[^A-Z0-9]', '', text.upper())
            
            if not clean_text:
                return OCRResult(success=False)
                
            return OCRResult(
                success=True,
                text=clean_text,
                confidence=0.9  # Simulated confidence; Tesseract provides per-character confidence if needed
            )
            
        except Exception:
            return OCRResult(success=False)

ocr_service = OCRService()
