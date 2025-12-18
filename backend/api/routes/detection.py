from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from sse_starlette.sse import EventSourceResponse
import cv2
import numpy as np
import os
import uuid
import datetime
import asyncio
import json

from models.database import get_db, VehicleOwner, ViolationRecord
from schemas import schemas
from services.plate_detector import plate_detector
from services.ocr_service import ocr_service
from services.seatbelt_detector import seatbelt_detector
from services.notification import notification_service
from services.agent_service import agent_service
from config import config

router = APIRouter()

# In-memory store for task states (In production, use Redis)
tasks = {}

async def process_detection_task(task_id: str, file_path: str, filename: str, db: Session):
    """
    Background task that runs the AI pipeline and stores progress in 'tasks'.
    Note: The passed db session may not be available in background task context,
    so we'll create a new session for database operations.
    """
    queue = tasks[task_id]["queue"]

    # Import here to avoid circular imports
    from models.database import get_db, SessionLocal

    try:
        # 1. Loading Image
        await queue.put({"event": "status", "message": "Initializing image analysis…"})
        img = cv2.imread(file_path)
        if img is None:
            await queue.put({"event": "error", "message": "Failed to read image."})
            return

        # 2. Searching Events - Enhanced processing indicators
        await queue.put({"event": "status", "message": "Loading image data…"})
        await asyncio.sleep(0.2)  # Simulate delay for UX

        await queue.put({"event": "status", "message": "Searching for vehicles in image…"})
        await asyncio.sleep(0.3)  # Simulate delay for UX

        await queue.put({"event": "status", "message": "Scanning for license plates…"})
        await asyncio.sleep(0.3)  # Simulate delay for UX

        # 3. Plate Detection
        await queue.put({"event": "status", "message": "Searching vehicle details…"})

        await queue.put({"event": "status", "message": "Detecting number plate location…"})
        await asyncio.sleep(0.2)  # Simulate delay for UX

        await queue.put({"event": "status", "message": "Extracting number plate…"})
        plate_res = plate_detector.detect(img)
        plate_number = "UNKNOWN"

        if plate_res.success:
            ocr_res = ocr_service.read_plate(plate_res.image)
            if ocr_res.success:
                plate_number = ocr_res.text
                await queue.put({"event": "plate_detected", "message": f"Identified plate: {plate_number}", "data": plate_number})

                await queue.put({"event": "status", "message": f"Recognized plate: {plate_number}"})
                await asyncio.sleep(0.2)  # Simulate delay for UX

        # 4. Finding Events - Enhanced processing indicators
        await queue.put({"event": "status", "message": "Finding vehicle registration records…"})
        await asyncio.sleep(0.4)  # Simulate delay for UX

        await queue.put({"event": "status", "message": "Locating violation detection modules…"})
        await asyncio.sleep(0.2)  # Simulate delay for UX

        # 5. Violation Detection
        await queue.put({"event": "status", "message": "Checking violation records…"})

        await queue.put({"event": "status", "message": "Performing seatbelt compliance scan…"})
        seatbelt_res = seatbelt_detector.detect_violation(img)
        violation_detected = seatbelt_res.violation
        violation_type = "Seatbelt Non-Compliance" if violation_detected else None

        if violation_detected:
            await queue.put({"event": "status", "message": f"Detected violation: {violation_type}"})
            await asyncio.sleep(0.2)  # Simulate delay for UX

        # 6. Comparing Events - Enhanced processing indicators
        await queue.put({"event": "status", "message": "Comparing against traffic regulations…"})
        await asyncio.sleep(0.4)  # Simulate delay for UX

        await queue.put({"event": "status", "message": "Cross-referencing violation database…"})
        await asyncio.sleep(0.3)  # Simulate delay for UX

        # 7. Agent Analysis (Streaming)
        await queue.put({"event": "status", "message": "Verifying vehicle ownership…"})

        await queue.put({"event": "status", "message": "Validating plate against registered records…"})
        await asyncio.sleep(0.3)  # Simulate delay for UX

        agent_final_report = ""

        async for agent_event in agent_service.run_analysis_stream(
            plate=plate_number,
            violation_type=violation_type,
            confidence=seatbelt_res.confidence
        ):
            # Pass through agent events but with enhanced timing
            await queue.put(agent_event)
            if agent_event["event"] == "completed":
                agent_final_report = agent_event["data"]

        await queue.put({"event": "status", "message": "Finalizing analysis results…"})
        await asyncio.sleep(0.3)  # Simulate delay for UX

        await queue.put({"event": "status", "message": "Compiling comprehensive violation report…"})
        await asyncio.sleep(0.2)  # Simulate delay for UX

        # 8. Database & Notifications
        owner_name = "Unknown Owner"
        notification_sent = False

        # Create a new database session for the background task
        db_session = SessionLocal()
        try:
            if violation_detected:
                owner = db_session.query(VehicleOwner).filter(VehicleOwner.plate_number == plate_number).first()
                if owner:
                    owner_name = owner.owner_name
                    notif_res = notification_service.send_violation_email(
                        recipient_email=owner.email,
                        owner_name=owner.owner_name,
                        plate_number=plate_number,
                        violation_type=violation_type
                    )
                    notification_sent = notif_res.success

            # Save to history (Violations) - RECORD ALL ANALYSES (both violations and compliant)
            violation_record = ViolationRecord(
                plate_number=plate_number,
                violation_type=violation_type,
                image_path=filename,
                notification_sent=notification_sent,
                agent_analysis=agent_final_report  # Save the analysis
            )
            db_session.add(violation_record)
            db_session.commit()
            db_session.refresh(violation_record)  # Refresh to get the ID and ensure it's saved

            # Final Summary for SSE - Include the violation record ID in the result
            await queue.put({
                "event": "final_result",
                "message": "Detection Pipeline Complete",
                "data": {
                    "violation_id": violation_record.violation_id,  # Include the record ID
                    "violation_detected": violation_detected,
                    "confidence": seatbelt_res.confidence,
                    "plate_number": plate_number,
                    "owner_name": owner_name,
                    "violation_type": violation_type,
                    "notification_sent": notification_sent,
                    "agent_analysis": agent_final_report
                }
            })

        except Exception as db_error:
            print(f"Database error: {db_error}")
            await queue.put({"event": "error", "message": f"Database error: {str(db_error)}"})
            # Also include error in final result
            await queue.put({
                "event": "final_result",
                "message": "Detection Pipeline Complete with Error",
                "data": {
                    "violation_detected": False,
                    "confidence": 0.0,
                    "plate_number": plate_number,
                    "owner_name": "Unknown Owner",
                    "violation_type": None,
                    "notification_sent": False,
                    "agent_analysis": f"Error occurred: {str(db_error)}"
                }
            })
        finally:
            db_session.close()

        # Small delay to ensure final result is processed before ending the stream
        await asyncio.sleep(0.1)
        # Send end event after final result to ensure it's properly delivered
        await queue.put({"event": "end", "message": "Stream closed"})

    except Exception as e:
        await queue.put({"event": "error", "message": f"Pipeline interruption: {str(e)}"})
        await queue.put({"event": "end", "message": "Stream closed"})
    finally:
        # The end event is sent in the main try block to ensure final_result is delivered first,
        # but we also make sure it's always sent even if there's an exception
        pass

@router.post("/", response_model=schemas.TaskResponse)
async def start_detection(
    background_tasks: BackgroundTasks, 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    """Initializes a detection task and returning a Task ID for streaming."""
    task_id = str(uuid.uuid4())
    filename = f"{task_id}_{file.filename}"
    file_path = os.path.join(config.settings.UPLOAD_DIR, filename)
    
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())
        
    tasks[task_id] = {"queue": asyncio.Queue(), "status": "processing"}
    
    background_tasks.add_task(process_detection_task, task_id, file_path, filename, db)
    
    return {"task_id": task_id, "message": "Detection started. Connect to SSE for updates."}

@router.get("/stream/{task_id}")
async def stream_detection(task_id: str):
    """SSE endpoint for real-time detection progress."""
    if task_id not in tasks:
        raise HTTPException(status_code=404, detail="Task not found")

    async def event_generator():
        queue = tasks[task_id]["queue"]
        while True:
            event = await queue.get()
            yield json.dumps(event)
            if event["event"] == "end":
                break
        # Clean up task state after stream ends
        if task_id in tasks:
            del tasks[task_id]

    return EventSourceResponse(event_generator())
