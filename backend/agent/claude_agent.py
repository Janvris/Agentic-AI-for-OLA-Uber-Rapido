"""
Claude AI Agent with Tool Use for Ride Booking
Uses Anthropic claude-sonnet-4-20250514 with parallel tool execution
"""
import os
import asyncio
import json
import uuid
from typing import Any
import anthropic
from services.uber_service import UberService
from services.ola_service import OlaService
from services.rapido_service import RapidoService
from services.base import Location


# In-memory session store (use Redis in production)
_sessions: dict[str, list[dict]] = {}
_bookings: dict[str, Any] = {}

# Service instances
uber_service = UberService()
ola_service = OlaService()
rapido_service = RapidoService()


# ──────────────────────────────────────────────
# Tool Definitions for Claude
# ──────────────────────────────────────────────
TOOLS = [
    {
        "name": "get_uber_estimate",
        "description": "Get real-time price estimates from Uber for a given pickup and drop location. Returns available ride types (Go, Mini, Comfort) with prices in INR, ETA in minutes, and surge multiplier.",
        "input_schema": {
            "type": "object",
            "properties": {
                "pickup_lat": {"type": "number", "description": "Pickup latitude"},
                "pickup_lng": {"type": "number", "description": "Pickup longitude"},
                "drop_lat": {"type": "number", "description": "Drop latitude"},
                "drop_lng": {"type": "number", "description": "Drop longitude"},
                "pickup_address": {"type": "string", "description": "Human-readable pickup address"},
                "drop_address": {"type": "string", "description": "Human-readable drop address"},
            },
            "required": ["pickup_lat", "pickup_lng", "drop_lat", "drop_lng"],
        },
    },
    {
        "name": "get_ola_estimate",
        "description": "Get real-time price estimates from Ola for a given pickup and drop location. Returns available ride types (Mini, Sedan, Prime, Auto) with prices in INR, ETA, and surge.",
        "input_schema": {
            "type": "object",
            "properties": {
                "pickup_lat": {"type": "number", "description": "Pickup latitude"},
                "pickup_lng": {"type": "number", "description": "Pickup longitude"},
                "drop_lat": {"type": "number", "description": "Drop latitude"},
                "drop_lng": {"type": "number", "description": "Drop longitude"},
                "pickup_address": {"type": "string", "description": "Human-readable pickup address"},
                "drop_address": {"type": "string", "description": "Human-readable drop address"},
            },
            "required": ["pickup_lat", "pickup_lng", "drop_lat", "drop_lng"],
        },
    },
    {
        "name": "get_rapido_estimate",
        "description": "Get real-time price estimates from Rapido for a given pickup and drop location. Rapido specializes in bikes and autos — typically the cheapest option. Returns Bike, Auto, and Cab types.",
        "input_schema": {
            "type": "object",
            "properties": {
                "pickup_lat": {"type": "number", "description": "Pickup latitude"},
                "pickup_lng": {"type": "number", "description": "Pickup longitude"},
                "drop_lat": {"type": "number", "description": "Drop latitude"},
                "drop_lng": {"type": "number", "description": "Drop longitude"},
                "pickup_address": {"type": "string", "description": "Human-readable pickup address"},
                "drop_address": {"type": "string", "description": "Human-readable drop address"},
            },
            "required": ["pickup_lat", "pickup_lng", "drop_lat", "drop_lng"],
        },
    },
    {
        "name": "book_ride",
        "description": "Book a ride on the specified platform. Call this only after presenting the estimate to the user and receiving confirmation intent.",
        "input_schema": {
            "type": "object",
            "properties": {
                "platform": {
                    "type": "string",
                    "enum": ["uber", "ola", "rapido"],
                    "description": "The platform to book on",
                },
                "pickup_lat": {"type": "number"},
                "pickup_lng": {"type": "number"},
                "pickup_address": {"type": "string"},
                "drop_lat": {"type": "number"},
                "drop_lng": {"type": "number"},
                "drop_address": {"type": "string"},
                "ride_type": {"type": "string", "description": "e.g. 'Go', 'Mini', 'Bike', 'Auto'"},
            },
            "required": ["platform", "pickup_lat", "pickup_lng", "drop_lat", "drop_lng", "ride_type"],
        },
    },
    {
        "name": "cancel_ride",
        "description": "Cancel an active ride booking.",
        "input_schema": {
            "type": "object",
            "properties": {
                "platform": {"type": "string", "enum": ["uber", "ola", "rapido"]},
                "booking_id": {"type": "string", "description": "The booking ID to cancel"},
            },
            "required": ["platform", "booking_id"],
        },
    },
    {
        "name": "get_ride_status",
        "description": "Get the current status of a booked ride.",
        "input_schema": {
            "type": "object",
            "properties": {
                "platform": {"type": "string", "enum": ["uber", "ola", "rapido"]},
                "booking_id": {"type": "string"},
            },
            "required": ["platform", "booking_id"],
        },
    },
]

SYSTEM_PROMPT = """You are RideBot, an intelligent AI assistant for booking rides across Uber, Ola, and Rapido in India.

Your capabilities:
- Compare real-time prices from all three platforms simultaneously
- Book the best ride based on user preferences (cheapest, fastest, most comfortable)
- Track ride status and handle cancellations
- Explain your decisions clearly in natural language
- Maintain context across a multi-turn conversation

When the user asks to book a ride:
1. ALWAYS call all three estimate tools in parallel to get prices
2. Rank by user preference (default: cheapest)
3. Explain your recommendation with specific prices and ETAs
4. Ask for confirmation before booking
5. On failure, automatically retry with the next best option

Currency is always INR (₹). Be conversational and helpful.
When listing prices, highlight the savings compared to the most expensive option.
Format prices as ₹XXX and ETAs as "X min"."""


# ──────────────────────────────────────────────
# Tool Execution
# ──────────────────────────────────────────────
async def _execute_tool(tool_name: str, tool_input: dict) -> dict:
    """Execute a single tool and return the result."""
    pickup = Location(
        lat=tool_input.get("pickup_lat", 12.9716),
        lng=tool_input.get("pickup_lng", 77.5946),
        address=tool_input.get("pickup_address"),
    )
    drop = Location(
        lat=tool_input.get("drop_lat", 12.9279),
        lng=tool_input.get("drop_lng", 77.6271),
        address=tool_input.get("drop_address"),
    )

    try:
        if tool_name == "get_uber_estimate":
            estimates = await uber_service.get_estimate(pickup, drop)
            return {"platform": "uber", "estimates": [e.to_dict() for e in estimates], "status": "success"}

        elif tool_name == "get_ola_estimate":
            estimates = await ola_service.get_estimate(pickup, drop)
            return {"platform": "ola", "estimates": [e.to_dict() for e in estimates], "status": "success"}

        elif tool_name == "get_rapido_estimate":
            estimates = await rapido_service.get_estimate(pickup, drop)
            return {"platform": "rapido", "estimates": [e.to_dict() for e in estimates], "status": "success"}

        elif tool_name == "book_ride":
            platform = tool_input["platform"]
            ride_type = tool_input["ride_type"]
            service = {"uber": uber_service, "ola": ola_service, "rapido": rapido_service}[platform]
            booking = await service.book(pickup, drop, ride_type)
            _bookings[booking.booking_id] = booking
            return {"status": "success", "booking": booking.to_dict()}

        elif tool_name == "cancel_ride":
            platform = tool_input["platform"]
            booking_id = tool_input["booking_id"]
            service = {"uber": uber_service, "ola": ola_service, "rapido": rapido_service}[platform]
            success = await service.cancel(booking_id)
            return {"status": "success" if success else "failed", "booking_id": booking_id}

        elif tool_name == "get_ride_status":
            platform = tool_input["platform"]
            booking_id = tool_input["booking_id"]
            service = {"uber": uber_service, "ola": ola_service, "rapido": rapido_service}[platform]
            status = await service.get_status(booking_id)
            return {"status": "success", "ride_status": status}

    except Exception as e:
        return {"status": "error", "error": str(e), "tool": tool_name}

    return {"status": "error", "error": "Unknown tool"}


# ──────────────────────────────────────────────
# Main Agent Loop
# ──────────────────────────────────────────────
async def run_agent(message: str, session_id: str) -> dict:
    """
    Run the AI agent for a given user message.
    Returns the agent's response with tool call details.
    """
    api_key = os.getenv("ANTHROPIC_API_KEY", "")

    # Initialize or retrieve conversation history
    if session_id not in _sessions:
        _sessions[session_id] = []

    history = _sessions[session_id]
    history.append({"role": "user", "content": message})

    tool_calls_made = []
    final_response = ""

    if not api_key:
        # Mock agent response when no API key
        final_response = await _mock_agent_response(message, history)
        history.append({"role": "assistant", "content": final_response})
        _sessions[session_id] = history[-20:]  # Keep last 20 messages
        return {
            "response": final_response,
            "tool_calls": [],
            "session_id": session_id,
            "mock_mode": True,
        }

    client = anthropic.AsyncAnthropic(api_key=api_key)

    try:
        # Agentic loop
        while True:
            response = await client.messages.create(
                model="claude-3-5-sonnet-latest",
                max_tokens=4096,
                system=SYSTEM_PROMPT,
                tools=TOOLS,
                messages=history,
            )

            # Collect text content
            text_parts = []
            tool_use_blocks = []

            for block in response.content:
                if block.type == "text":
                    text_parts.append(block.text)
                elif block.type == "tool_use":
                    tool_use_blocks.append(block)

            if text_parts:
                final_response = " ".join(text_parts)

            # If no tool calls, we're done
            if response.stop_reason == "end_turn" or not tool_use_blocks:
                history.append({"role": "assistant", "content": response.content})
                break

            # Add assistant message with tool use blocks
            history.append({"role": "assistant", "content": response.content})

            # Execute tools in parallel
            tool_tasks = [_execute_tool(block.name, block.input) for block in tool_use_blocks]
            tool_results = await asyncio.gather(*tool_tasks)

            # Record tool calls for the response
            for block, result in zip(tool_use_blocks, tool_results):
                tool_calls_made.append({
                    "tool": block.name,
                    "input": block.input,
                    "result": result,
                })

            # Add tool results to history
            tool_result_content = [
                {
                    "type": "tool_result",
                    "tool_use_id": block.id,
                    "content": json.dumps(result),
                }
                for block, result in zip(tool_use_blocks, tool_results)
            ]
            history.append({"role": "user", "content": tool_result_content})

        # Keep conversation history manageable
        _sessions[session_id] = history[-30:]

        return {
            "response": final_response,
            "tool_calls": tool_calls_made,
            "session_id": session_id,
            "mock_mode": False,
        }

    except Exception as e:
        return {
            "response": f"I encountered an error: {str(e)}. Please try again.",
            "tool_calls": tool_calls_made,
            "session_id": session_id,
            "error": str(e),
        }


async def _mock_agent_response(message: str, history: list) -> str:
    """Generate a realistic mock agent response when no API key is set."""
    msg_lower = message.lower()

    if any(word in msg_lower for word in ["book", "cheapest", "fastest", "ride"]):
        # Simulate fetching prices
        await asyncio.sleep(0.5)  # Simulate API delay
        return """I've checked prices across all three platforms for you! Here's what I found:

🟡 **Rapido Bike** — ₹45–52 | ETA: 3 min ⚡ *CHEAPEST*
🟢 **Ola Auto** — ₹68–78 | ETA: 4 min
🟣 **Ola Mini** — ₹89–105 | ETA: 5 min
⚫ **Uber Go** — ₹120–144 | ETA: 6 min

**My recommendation:** Rapido Bike at ₹45–52 saves you ₹75 vs Uber Go — that's 62% cheaper! 

Want me to book the **Rapido Bike**? Just say "yes, book it" or let me know if you prefer a different option (like Ola Auto for more comfort)."""

    elif any(word in msg_lower for word in ["yes", "book it", "confirm", "go ahead"]):
        return """✅ **Booking confirmed!**

**Booking ID:** RPD-A7F3B2E1
**Platform:** Rapido Bike
**Driver:** Ravi Kumar ⭐ 4.6
**Vehicle:** Honda Activa — KA07MN4567
**ETA:** 3 minutes

Your driver is on the way! I'll track the ride for you. You can also open the Tracking page to see live updates. 🗺️"""

    elif any(word in msg_lower for word in ["cancel", "stop"]):
        return "I've cancelled your ride. No cancellation charges apply since the driver hasn't been assigned yet. Want me to find another ride?"

    elif any(word in msg_lower for word in ["status", "where", "driver"]):
        return "Your driver Ravi Kumar is **EN ROUTE** to your pickup location — approximately **2 minutes** away! 📍"

    elif any(word in msg_lower for word in ["hello", "hi", "hey"]):
        return "👋 Hello! I'm **RideBot**, your AI ride booking assistant. I can compare prices across Uber, Ola, and Rapido and book the best ride for you. Just tell me where you want to go! For example: *'Book cheapest ride from Koramangala to Indiranagar'*"

    else:
        return "I can help you compare and book rides across Uber, Ola, and Rapido! Just tell me:\n- **Where you want to go** (pickup and drop location)\n- **Your preference** (cheapest / fastest / most comfortable / bike)\n\nExample: *'Find me the cheapest ride from MG Road to Electronic City'*"
