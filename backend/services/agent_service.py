from agents import Agent, Runner, function_tool
from agents.models.openai_chatcompletions import OpenAIChatCompletionsModel
from agents.run import RunConfig
from openai import AsyncOpenAI
from pydantic import BaseModel, Field
from dataclasses import dataclass
from typing import Optional, List, Union, Any
import logging
import asyncio
from enum import Enum
from config import config

# Assuming a mock guardrail function for now as the library specific one might need extra imports
# In a real scenario, we'd import specific Guardrail classes from the SDK.

class AgentModelType(str, Enum):
    """Supported AI model types"""
    GEMINI_FLASH = "gemini-2.5-flash"
    GEMINI_PRO = "gemini-1.5-pro"
    GPT_4 = "gpt-4"
    GPT_4O = "gpt-4o"
    GPT_4O_MINI = "gpt-4o-mini"

@dataclass
class AgentConfig:
    api_key: str
    model: str = "gemini-2.5-flash"
    base_url: str = "https://generativelanguage.googleapis.com/v1beta/openai/"  # Google's OpenAI-compatible endpoint
    temperature: float = 0.7
    max_tokens: int = 1024

class TrafficViolationTools:
    """Collection of tools for traffic violation agents"""

    @staticmethod
    @function_tool
    def lookup_violation_history(plate_number: str) -> str:
        """Lookup violation history by plate number."""
        # Simulated DB call - in a real implementation, this would query a database
        return f"Violation Record for {plate_number}: 1 Speeding Ticket (Pending Appeal), 1 Parking Ticket (Paid)."

    @staticmethod
    @function_tool
    def get_traffic_law_info(query: str) -> str:
        """Search knowledge base for traffic laws."""
        # Simulated RAG - in a real implementation, this would query a traffic law database
        return "Traffic Law 404: Speed limit in residential zones is 30mph unless otherwise posted."

    @staticmethod
    @function_tool
    def get_vehicle_owner_info(plate_number: str) -> str:
        """Get vehicle owner information by plate number."""
        # Simulated DB call - in a real implementation, this would query vehicle registration database
        return f"Owner Info for {plate_number}: John Doe, address: 123 Main St, license: DL123456"

class RobustAgentService:
    """
    Enterprise-grade AI Agent Service implementing:
    - Multi-Agent Triage Pattern
    - Input Guardrails
    - Tool-based Handoffs
    """
    def __init__(self):
        self.config = AgentConfig(
            api_key=config.settings.OPENAI_API_KEY
        )
        self.enabled = self.config.api_key and self.config.api_key != "your-openai-api-key"

        if self.enabled:
            # Configure OpenAI client for Google Gemini
            self.external_client = AsyncOpenAI(
                api_key=self.config.api_key,
                base_url=self.config.base_url
            )

            # Configure model for Google Gemini
            self.model = OpenAIChatCompletionsModel(
                model=self.config.model,
                openai_client=self.external_client
            )

            # Configure run config
            self.run_config = RunConfig(
                model=self.model,
                model_provider=self.external_client,
                tracing_disabled=True
            )

        self.tools = TrafficViolationTools()

    # --- AGENTS ---

    def get_violation_agent(self) -> Agent:
        return Agent(
            name="Violation Specialist",
            instructions="You are a specialist in traffic violations. Look up records and explain fines. Be precise and professional.",
            model=self.model,
            tools=[self.tools.lookup_violation_history, self.tools.get_vehicle_owner_info]
        )

    def get_support_agent(self) -> Agent:
        return Agent(
            name="General Support",
            instructions="You help users navigate the dashboard and understand general traffic laws. Use the doc search tool.",
            model=self.model,
            tools=[self.tools.get_traffic_law_info]
        )

    def get_triage_agent(self) -> Agent:
        # Create specialized agents for handoff - these need to be created with the same model
        violation_agent = Agent(
            name="Violation Specialist",
            instructions="You are a specialist in traffic violations. Look up records and explain fines. Be precise and professional.",
            model=self.model,  # Use Google Gemini model
            tools=[self.tools.lookup_violation_history, self.tools.get_vehicle_owner_info]
        )

        support_agent = Agent(
            name="General Support",
            instructions="You help users navigate the dashboard and understand general traffic laws. Use the doc search tool.",
            model=self.model,  # Use Google Gemini model
            tools=[self.tools.get_traffic_law_info]
        )

        return Agent(
            name="Triage Agent",
            instructions=(
                "You are the Request Router. Analyze the user's help request.\n"
                "- If it's about a specific ticket, fine, or plate number, handoff to 'Violation Specialist'.\n"
                "- If it's a general question or navigation help, handoff to 'General Support'.\n"
                "- If unclear, ask for clarification."
            ),
            model=self.model, # Use Google Gemini model for triage too
            handoffs=[violation_agent, support_agent]
        )

    # --- RUNNER ---

    async def run_chat_stream(self, message: str):
        """
        Orchestrates the chat conversation using Google Gemini with proper streaming.
        """
        if not self.enabled:
            yield {"event": "error", "message": "AI System Unavailable (Missing API Key)"}
            return

        # 1. Input Guardrail (Simple Pattern)
        forbidden_topics = ["politics", "finance", "medical"]
        if any(topic in message.lower() for topic in forbidden_topics):
            yield {"event": "end", "message": "I cannot discuss that topic. I am a Traffic Enforcement Assistant."}
            return

        try:
            # Send initial status to client
            yield {"event": "status", "message": "Connecting to Traffic Assistant..."}

            # Debug: Print to see if we reach the API call
            print(f"DEBUG: About to call Gemini API with message: {message}")

            # Use the AsyncOpenAI client directly to call the Gemini API with streaming
            # Note: Google's OpenAI-compatible endpoint may handle streaming differently
            stream = await self.external_client.chat.completions.create(
                model="gemini-2.5-flash",
                messages=[
                    {"role": "system", "content": "You are a helpful Traffic Enforcement Assistant. Answer questions about traffic laws, violations, enforcement procedures, and the traffic violation detection system. Be helpful, accurate, and conversational."},
                    {"role": "user", "content": message}
                ],
                temperature=0.7,
                max_tokens=1024,
                stream=True  # Enable streaming
            )

            # Process the streaming response
            async for chunk in stream:
                if chunk.choices and chunk.choices[0].delta and chunk.choices[0].delta.content:
                    content = chunk.choices[0].delta.content
                    yield {"event": "token", "data": content}
                # Check if the stream is done
                elif chunk.choices and chunk.choices[0].finish_reason:
                    break

        except Exception as e:
            logging.error(f"Direct Gemini API call failed: {e}")
            print(f"ERROR: Gemini API call failed: {e}")
            yield {"event": "error", "message": "An internal agent error occurred."}

    async def run_analysis_stream(self, plate: str, violation_type: str, confidence: float):
        """
        Orchestrates the AI analysis of a detected violation with visual status updates using Google Gemini.
        """
        if not self.enabled:
            # Fallback for when API key is missing
            await asyncio.sleep(1)
            yield {"event": "status", "message": "Analyzing violation context..."}
            await asyncio.sleep(1)
            yield {"event": "status", "message": "Verifying vehicle ownership details..."}
            await asyncio.sleep(1)
            yield {"event": "completed", "data": "AI Agent unavailable. Please configure API Key."}
            return

        yield {"event": "status", "message": "Analyzing violation context..."}

        # 1. Create a focused agent for this task
        violation_agent = self.get_violation_agent()

        # 2. Construct the prompt
        prompt = (
            f"Analyze a potential traffic violation.\n"
            f"Plate: {plate}\n"
            f"Detected Issue: {violation_type}\n"
            f"Confidence: {confidence:.2f}\n"
            f"Please verify this against traffic laws and generate a short official assessment."
        )

        full_response = ""

        try:
            # 3. Run the analysis with Gemini
            yield {"event": "status", "message": "Cross-referencing traffic laws..."}

            result = await Runner.run(
                violation_agent,
                prompt,
                run_config=self.run_config
            )

            full_response = result.final_output

            yield {"event": "status", "message": "Generating enforcement report..."}
            await asyncio.sleep(0.3)  # Slight pause for UX

            yield {"event": "completed", "data": full_response}

        except Exception as e:
            logging.error(f"Analysis Failed: {e}")
            yield {"event": "error", "message": "AI Analysis failed during processing."}

    # Keep compatibility with detection system
    async def get_owner_info(self, plate: str):
        """Get vehicle owner info using agent tools."""
        if not self.enabled:
            return f"Owner Info for {plate}: Unavailable (API Key Missing)"

        try:
            # Create a simple agent to lookup owner info
            owner_agent = self.get_violation_agent()

            result = await Runner.run(
                owner_agent,
                f"Get owner information for plate number: {plate}",
                run_config=self.run_config
            )

            return result.final_output
        except Exception as e:
            logging.error(f"Owner lookup failed: {e}")
            return f"Error retrieving owner info for {plate}: {str(e)}"

# Singleton for easy import
agent_service = RobustAgentService()
