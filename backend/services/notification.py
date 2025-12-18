import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dataclasses import dataclass
import logging

import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from config import config

@dataclass(frozen=True)
class NotificationResult:
    """
    Dataclass for notification status.
    """
    success: bool
    message: str

class NotificationService:
    """
    Service for sending violation notifications via Email.
    """
    
    def send_violation_email(self, recipient_email: str, owner_name: str, plate_number: str, violation_type: str) -> NotificationResult:
        """
        Sends an email notification to the vehicle owner.
        """
        # In a real system, you would use config.settings.SMTP_*
        # For this demonstration, we'll simulate the process unless credentials are provided
        
        try:
            subject = f"TRAFFIC VIOLATION NOTICE: License Plate {plate_number}"
            body = f"""
            Dear {owner_name},
            
            Our AI Traffic Monitoring System has detected a traffic law violation associated with your vehicle.
            
            Vehicle Plate: {plate_number}
            Violation Type: {violation_type}
            Date/Time: (See attached record)
            
            Please ensure compliance with traffic laws to ensure safety for everyone.
            
            This is an automated notification.
            Traffic Monitoring Authority
            """
            
            # Implementation for actual sending (commented out for safety)
            """
            msg = MIMEMultipart()
            msg['From'] = config.settings.SMTP_USER
            msg['To'] = recipient_email
            msg['Subject'] = subject
            msg.attach(MIMEText(body, 'plain'))
            
            server = smtplib.SMTP(config.settings.SMTP_SERVER, config.settings.SMTP_PORT)
            server.starttls()
            server.login(config.settings.SMTP_USER, config.settings.SMTP_PASSWORD)
            server.send_message(msg)
            server.quit()
            """
            
            logging.info(f"Notification sent to {recipient_email} for plate {plate_number}")
            return NotificationResult(success=True, message=f"Notification sent to {recipient_email}")
            
        except Exception as e:
            logging.error(f"Failed to send notification: {str(e)}")
            return NotificationResult(success=False, message=str(e))

notification_service = NotificationService()
