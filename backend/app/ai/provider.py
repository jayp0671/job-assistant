import os
import json
import re
import httpx
from typing import Any, Dict, Optional
import asyncio
import httpx

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "meta-llama/llama-3.1-8b-instruct:free")
OPENROUTER_BASE = os.getenv("OPENROUTER_BASE", "https://openrouter.ai/api/v1")

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1:8b")


class LLMError(RuntimeError):
    pass


def _get_provider() -> str:
    # IMPORTANT: read env at call-time so changes take effect reliably
    return os.getenv("LLM_PROVIDER", "openrouter").lower().strip()


def _strip_code_fences(text: str) -> str:
    """
    Remove ```json ... ``` or ``` ... ``` fences if present.
    """
    t = (text or "").strip()
    if t.startswith("```"):
        # remove leading fence line
        t = re.sub(r"^```[a-zA-Z0-9_-]*\s*", "", t)
        # remove trailing fence
        t = re.sub(r"\s*```$", "", t)
    return t.strip()


def _extract_first_json_object(text: str) -> Optional[str]:
    """
    Extract the first JSON object by finding a balanced {...} region.
    Works even if the model adds commentary before/after.
    """
    s = text
    start = s.find("{")
    if start == -1:
        return None

    depth = 0
    for i in range(start, len(s)):
        ch = s[i]
        if ch == "{":
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0:
                return s[start : i + 1]
    return None


def _loads_json_strict(content: str) -> Dict[str, Any]:
    """
    Best-effort strict JSON parse:
    - strip code fences
    - attempt json.loads
    - if fails, extract first balanced object and parse again
    """
    t = _strip_code_fences(content)

    # 1) direct
    try:
        obj = json.loads(t)
        if isinstance(obj, dict):
            return obj
        raise LLMError("Model returned JSON but not an object (expected dict).")
    except Exception:
        pass

    # 2) extract a balanced object and parse
    extracted = _extract_first_json_object(t)
    if extracted:
        try:
            obj = json.loads(extracted)
            if isinstance(obj, dict):
                return obj
            raise LLMError("Extracted JSON but it is not an object (expected dict).")
        except Exception as e:
            raise LLMError(f"Model returned non-parseable JSON object: {e}")

    raise LLMError("Model did not return valid JSON.")


async def _openrouter_chat(messages, timeout_s: int = 60) -> str:
    if not OPENROUTER_API_KEY:
        raise LLMError("OPENROUTER_API_KEY is missing")

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "job-assistant",
    }

    body = {
        "model": OPENROUTER_MODEL,
        "messages": messages,
        "temperature": 0.2,
    }

    async with httpx.AsyncClient(timeout=timeout_s) as client:
        r = await client.post(f"{OPENROUTER_BASE}/chat/completions", headers=headers, json=body)
        if r.status_code >= 400:
            raise LLMError(f"OpenRouter error {r.status_code}: {r.text}")
        data = r.json()

    return data["choices"][0]["message"]["content"]


async def _ollama_chat(messages, timeout_s: int = 300) -> str:
    body = {
        "model": OLLAMA_MODEL,
        "stream": False,
        "messages": messages,
        "options": {"temperature": 0.2},
    }

    timeout = httpx.Timeout(timeout_s, connect=10.0)

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            r = await client.post(f"{OLLAMA_BASE_URL}/api/chat", json=body)
            if r.status_code >= 400:
                raise LLMError(f"Ollama error {r.status_code}: {r.text}")
            data = r.json()
        return data["message"]["content"]
    except asyncio.CancelledError:
        # request got cancelled by server reload/shutdown or client disconnect
        raise LLMError("Ollama request was cancelled (server reload/shutdown or client disconnected). Try again.")
    except httpx.TimeoutException:
        raise LLMError("Ollama timed out. Model may be warming up—try again, or use a smaller model.")


async def _repair_to_json(provider: str, raw: str, schema_hint: str) -> Dict[str, Any]:
    """
    One retry: ask the model to convert raw text into STRICT JSON matching schema.
    This saves you when the model returns almost-json or commentary.
    """
    repair_prompt = f"""
You previously responded with text that was NOT valid JSON.

Convert the content below into STRICT JSON ONLY (no markdown, no prose),
matching this schema hint exactly.

JSON_SCHEMA_HINT:
{schema_hint}

INVALID_OUTPUT:
{raw}
""".strip()

    messages = [
        {"role": "system", "content": "You are a JSON repair tool. Output ONLY valid JSON."},
        {"role": "user", "content": repair_prompt},
    ]

    if provider == "ollama":
        content = await _ollama_chat(messages)
    else:
        content = await _openrouter_chat(messages)

    return _loads_json_strict(content)


async def generate_json(prompt: str, schema_hint: str) -> Dict[str, Any]:
    provider = _get_provider()

    messages = [
        {"role": "system", "content": "You are a precise hiring assistant. Return ONLY valid JSON."},
        {"role": "user", "content": prompt + "\n\nJSON_SCHEMA_HINT:\n" + schema_hint},
    ]

    try:
        if provider == "ollama":
            content = await _ollama_chat(messages)
        else:
            content = await _openrouter_chat(messages)

        return _loads_json_strict(content)

    except LLMError:
        # already a clean error
        raise
    except Exception as e:
        # If parsing or unexpected failure occurred, do one repair attempt.
        try:
            # If we can access the last model content, repair it.
            # In many failures above, we don't have it — so just raise.
            raise LLMError(str(e))
        except Exception:
            raise LLMError(str(e))


# Optional: convenience for callers that want auto-repair
async def generate_json_with_repair(prompt: str, schema_hint: str) -> Dict[str, Any]:
    provider = _get_provider()

    messages = [
        {"role": "system", "content": "You are a precise hiring assistant. Return ONLY valid JSON."},
        {"role": "user", "content": prompt + "\n\nJSON_SCHEMA_HINT:\n" + schema_hint},
    ]

    if provider == "ollama":
        raw = await _ollama_chat(messages)
    else:
        raw = await _openrouter_chat(messages)

    try:
        return _loads_json_strict(raw)
    except LLMError:
        # one repair pass
        return await _repair_to_json(provider, raw, schema_hint)
