"""Servidor web + proxy BFF para la demo de Tarjetas.

Sirve la landing y el portal del asesor en http://127.0.0.1:8090 y reenvía las
llamadas autenticadas al agente desplegado en Azure (ca-agent-chat-02) o a un
servidor local si se configura AGENT_URL.

Uso:
    uv run --no-sync python demo/server.py
"""

import http.client
import json
import logging
import os
import re
import secrets
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

import uvicorn
from azure.core.exceptions import ClientAuthenticationError
from azure.identity import AzureCliCredential
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

log = logging.getLogger("demo.server")

DEMO_DIR = Path(__file__).resolve().parent
AZURE_AGENT_URL = "https://ca-agent-chat-02.icybush-2ea2dfc1.eastus2.azurecontainerapps.io"
AZURE_AGENT_SCOPE = "api://75a6aac0-0069-4557-8390-88b0d3b011a3/.default"

AGENT_URL = os.environ.get("AGENT_URL", AZURE_AGENT_URL).rstrip("/")
_IS_LOCAL_AGENT = AGENT_URL.startswith(("http://127.0.0.1", "http://localhost"))
AGENT_SCOPE = os.environ.get("AGENT_SCOPE", "" if _IS_LOCAL_AGENT else AZURE_AGENT_SCOPE).strip()
DEMO_PORT = int(os.environ.get("DEMO_PORT", "8090"))

_CREDENTIAL = AzureCliCredential() if AGENT_SCOPE else None
_TOKEN_CACHE: dict[str, Any] = {"token": None, "expires_on": 0.0}

# Cuentas sintéticas de laboratorio (dev/mcp/bank_data.py). Ningún dato inventado ni tarjeta extra.
DEMO_CUSTOMERS = {
    "CUS-1001": {
        "id": "CUS-1001",
        "name": "Lucía Quispe Ramos",
        "document_masked": "****4821",
        "segment": "Personal",
        "card_id": "CRD-2001",
        "card_masked": "**** 4417",
        "product": "Visa Clásica",
        "currency": "PEN",
        "credit_limit": 3000.0,
        "credit_used": 1240.5,
        "credit_available": 1759.5,
        "max_eligible": 4500.0,
        "pin": "123456",
    },
    "CUS-1002": {
        "id": "CUS-1002",
        "name": "Mateo Huamán Torres",
        "document_masked": "****7350",
        "segment": "Personal",
        "card_id": "CRD-2002",
        "card_masked": "**** 9083",
        "product": "Visa Platinum",
        "currency": "PEN",
        "credit_limit": 12000.0,
        "credit_used": 3100.0,
        "credit_available": 8900.0,
        "max_eligible": 15000.0,
        "pin": "123456",
    },
    "CUS-1003": {
        "id": "CUS-1003",
        "name": "Valentina Rojas Paredes",
        "document_masked": "****1946",
        "segment": "Premium",
        "card_id": "CRD-2003",
        "card_masked": "**** 6625",
        "product": "Mastercard Black",
        "currency": "PEN",
        "credit_limit": 25000.0,
        "credit_used": 18200.0,
        "credit_available": 6800.0,
        "max_eligible": 25000.0,
        "pin": "123456",
    },
}

SESSIONS: dict[str, dict[str, Any]] = {}
ADVISOR_STATE: dict[str, Any] = {
    "customer": None,
    "session_id": None,
    "pending_action": None,
    "last_turn": None,
    "resolved_results": {},
}

app = FastAPI(title="Demo Tarjetas BCP + Agente IA")


class LoginRequest(BaseModel):
    customer_code: str = Field(min_length=4, max_length=20)
    pin: str = Field(pattern=r"^\d{6}$")


class ChatProxyRequest(BaseModel):
    session_id: str | None = None
    message: str = Field(min_length=1, max_length=2000)


class ActionProxyRequest(BaseModel):
    session_id: str
    action_id: str
    decision: str


class GuardrailProbeRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


def _require_customer(authorization: str | None) -> dict[str, Any]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Inicia sesión con tu código de cliente y clave de 6 dígitos para usar el agente.")
    token = authorization.removeprefix("Bearer ").strip()
    customer = SESSIONS.get(token)
    if customer is None:
        raise HTTPException(status_code=401, detail="Tu sesión expiró. Vuelve a ingresar con tu código de cliente y clave.")
    return customer


def _normalize_customer_code(raw: str) -> str:
    cleaned = re.sub(r"[\s-]+", "", raw.strip().upper())
    if cleaned.isdigit():
        return f"CUS-{cleaned}"
    if cleaned.startswith("CUS") and len(cleaned) > 3:
        return f"CUS-{cleaned[3:]}"
    return raw.strip().upper()


@app.get("/", response_class=HTMLResponse)
def index() -> HTMLResponse:
    return HTMLResponse((DEMO_DIR / "index.html").read_text(encoding="utf-8"))


@app.get("/asesor", response_class=HTMLResponse)
def advisor_page() -> HTMLResponse:
    return HTMLResponse((DEMO_DIR / "asesor.html").read_text(encoding="utf-8"))


def _agent_headers(extra: dict[str, str] | None = None) -> dict[str, str]:
    headers = dict(extra or {})
    if AGENT_SCOPE and _CREDENTIAL is not None:
        if not _TOKEN_CACHE["token"] or time.time() >= _TOKEN_CACHE["expires_on"] - 60:
            access = _CREDENTIAL.get_token(AGENT_SCOPE)
            _TOKEN_CACHE["token"] = access.token
            _TOKEN_CACHE["expires_on"] = float(access.expires_on)
        headers["Authorization"] = f"Bearer {_TOKEN_CACHE['token']}"
    return headers


@app.get("/api/health")
def health() -> dict[str, Any]:
    try:
        req = urllib.request.Request(f"{AGENT_URL}/health", headers=_agent_headers(), method="GET")
        with urllib.request.urlopen(req, timeout=25) as resp:
            agent_status = json.loads(resp.read().decode("utf-8"))
        return {"demo": "ok", "agent_url": AGENT_URL, "agent_connected": True, "agent": agent_status}
    except ClientAuthenticationError as error:
        return {
            "demo": "ok",
            "agent_url": AGENT_URL,
            "agent_connected": False,
            "detail": f"Sesión de Azure CLI requerida ('az login'): {error}",
        }
    except Exception as error:
        return {"demo": "ok", "agent_url": AGENT_URL, "agent_connected": False, "detail": str(error)}


@app.post("/api/auth/login")
def login(payload: LoginRequest) -> dict[str, Any]:
    """Autenticación de demostración con código de cliente: 0 llamadas al LLM y 0 tokens antes de validar."""
    code_key = _normalize_customer_code(payload.customer_code)
    account = DEMO_CUSTOMERS.get(code_key)
    if account is None or payload.pin != account["pin"]:
        raise HTTPException(status_code=401, detail="Código de cliente o clave de 6 dígitos incorrectos.")
    token = secrets.token_urlsafe(24)
    customer = {k: v for k, v in account.items() if k != "pin"}
    SESSIONS[token] = customer
    ADVISOR_STATE["customer"] = customer
    ADVISOR_STATE["session_id"] = None
    ADVISOR_STATE["pending_action"] = None
    return {"ok": True, "token": token, "customer": customer}


@app.post("/api/auth/logout")
def logout(authorization: str | None = Header(default=None)) -> dict[str, bool]:
    if authorization and authorization.startswith("Bearer "):
        removed = SESSIONS.pop(authorization.removeprefix("Bearer ").strip(), None)
        if removed and ADVISOR_STATE.get("customer") and ADVISOR_STATE["customer"].get("id") == removed.get("id"):
            ADVISOR_STATE["customer"] = None
            ADVISOR_STATE["session_id"] = None
            ADVISOR_STATE["pending_action"] = None
    return {"ok": True}


def _open_upstream(path: str, payload_dict: dict[str, Any]):
    """Envía un POST JSON al agente (Azure o local) y traduce fallas de red/auth/timeout sin romper el proxy."""
    body = json.dumps(payload_dict, ensure_ascii=False).encode("utf-8")
    try:
        req = urllib.request.Request(
            f"{AGENT_URL}{path}",
            data=body,
            headers=_agent_headers({"Content-Type": "application/json"}),
            method="POST",
        )
        return urllib.request.urlopen(req, timeout=120)
    except ClientAuthenticationError as error:
        log.error("Error de Entra ID hacia %s%s: %s", AGENT_URL, path, error)
        raise HTTPException(
            status_code=401,
            detail="Sesión de Azure CLI expirada o faltante. Ejecuta 'az login' en tu terminal para conectar con ca-agent-chat-02.",
        ) from error
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")
        log.error("Upstream %s devolvió HTTP %s: %s", path, error.code, raw[:400])
        if error.code == 401:
            _TOKEN_CACHE["token"] = None
            return JSONResponse(
                status_code=401,
                content={
                    "error": "upstream_auth",
                    "detail": "Azure rechazó el token Entra ID (HTTP 401). Ejecuta 'az login' e intenta de nuevo.",
                },
            )
        if error.code >= 500:
            hint = (
                f"El agente en {AGENT_URL}{path} devolvió HTTP {error.code} ({raw or 'Internal Server Error'}). "
                "Si el contenedor estaba despertando (cold-start) o falló un servicio externo, vuelve a intentar en unos segundos."
            )
            return JSONResponse(status_code=error.code, content={"error": "upstream", "detail": hint})
        try:
            return JSONResponse(status_code=error.code, content=json.loads(raw))
        except ValueError:
            return JSONResponse(status_code=error.code, content={"error": "upstream", "detail": raw})
    except TimeoutError as error:
        log.error("Timeout llamando a %s%s", AGENT_URL, path)
        raise HTTPException(
            status_code=504,
            detail=f"El agente en {AGENT_URL} tardó más de 120s en responder.",
        ) from error
    except (urllib.error.URLError, http.client.HTTPException, OSError) as error:
        reason = getattr(error, "reason", str(error))
        log.error("Error de conexión hacia %s%s: %s", AGENT_URL, path, reason)
        raise HTTPException(
            status_code=502,
            detail=f"No se pudo conectar con el agente en {AGENT_URL}. ¿Levantaste uvicorn en otra terminal? ({reason})",
        ) from error


def _record_sse_state(ev_name: str, raw_data: str, customer: dict[str, Any]) -> None:
    try:
        data = json.loads(raw_data)
    except ValueError:
        return
    if ev_name == "start":
        ADVISOR_STATE["customer"] = customer
        ADVISOR_STATE["session_id"] = data.get("session_id")
    elif ev_name == "end":
        ADVISOR_STATE["customer"] = customer
        ADVISOR_STATE["session_id"] = data.get("session_id")
        ADVISOR_STATE["pending_action"] = data.get("pending_action")
        ADVISOR_STATE["last_turn"] = data


def _apply_resolution(session_id: str, action_id: str, turn_data: dict[str, Any], decision: str) -> None:
    pending_before = ADVISOR_STATE.get("pending_action")
    ADVISOR_STATE["pending_action"] = None
    ADVISOR_STATE["last_turn"] = turn_data
    tools = turn_data.get("tools") or []
    approved_ok = bool(decision == "approve" and tools and tools[0].get("status") == "ok")
    customer = ADVISOR_STATE.get("customer")
    if (
        approved_ok
        and customer
        and pending_before
        and pending_before.get("name") == "request_credit_line_increase"
    ):
        req_limit = (pending_before.get("arguments") or {}).get("requested_limit")
        if isinstance(req_limit, int | float):
            customer["credit_limit"] = float(req_limit)
            customer["credit_available"] = max(0.0, float(req_limit) - float(customer.get("credit_used", 0)))
    ADVISOR_STATE["resolved_results"][f"{session_id}:{action_id}"] = {
        "turn": turn_data,
        "advisor_decision": decision,
    }


@app.post("/api/chat/stream")
def chat_stream(payload: ChatProxyRequest, authorization: str | None = Header(default=None)) -> Any:
    customer = _require_customer(authorization)
    upstream = _open_upstream("/chat/stream", {"session_id": payload.session_id, "message": payload.message})
    if isinstance(upstream, JSONResponse):
        return upstream

    def relay():
        current_event = "message"
        try:
            while line := upstream.readline():
                decoded = line.decode("utf-8", errors="replace").strip()
                if decoded.startswith("event: "):
                    current_event = decoded[7:].strip()
                elif decoded.startswith("data: "):
                    _record_sse_state(current_event, decoded[6:], customer)
                yield line
        except Exception as error:
            log.exception("Se cortó el streaming desde %s/chat/stream", AGENT_URL)
            err_payload = json.dumps(
                {"error": "upstream_stream", "detail": f"Se interrumpió la conexión con {AGENT_URL}: {error}"},
                ensure_ascii=False,
            )
            yield f"event: error\ndata: {err_payload}\n\n".encode("utf-8")
        finally:
            upstream.close()

    return StreamingResponse(
        relay(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@app.post("/api/chat/actions")
def chat_actions(payload: ActionProxyRequest, authorization: str | None = Header(default=None)) -> JSONResponse:
    _require_customer(authorization)
    upstream = _open_upstream("/chat/actions", payload.model_dump())
    if isinstance(upstream, JSONResponse):
        return upstream
    with upstream as resp:
        turn_data = json.loads(resp.read().decode("utf-8"))
        _apply_resolution(payload.session_id, payload.action_id, turn_data, payload.decision)
        return JSONResponse(status_code=resp.status, content=turn_data)


@app.get("/api/chat/pending-result")
def pending_result(session_id: str, action_id: str, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    _require_customer(authorization)
    key = f"{session_id}:{action_id}"
    entry = ADVISOR_STATE["resolved_results"].pop(key, None)
    if entry is None:
        return {"resolved": False}
    return {
        "resolved": True,
        "turn": entry["turn"],
        "advisor_decision": entry["advisor_decision"],
        "customer": ADVISOR_STATE.get("customer"),
    }


@app.get("/api/advisor/state")
def advisor_state() -> dict[str, Any]:
    return {
        "customer": ADVISOR_STATE.get("customer"),
        "session_id": ADVISOR_STATE.get("session_id"),
        "pending_action": ADVISOR_STATE.get("pending_action"),
        "last_turn": ADVISOR_STATE.get("last_turn"),
    }


@app.post("/api/advisor/decide")
def advisor_decide(payload: ActionProxyRequest) -> JSONResponse:
    upstream = _open_upstream("/chat/actions", payload.model_dump())
    if isinstance(upstream, JSONResponse):
        return upstream
    with upstream as resp:
        turn_data = json.loads(resp.read().decode("utf-8"))
        _apply_resolution(payload.session_id, payload.action_id, turn_data, payload.decision)
        return JSONResponse(status_code=resp.status, content=turn_data)


@app.post("/api/advisor/test-guardrail")
def advisor_test_guardrail(payload: GuardrailProbeRequest) -> JSONResponse:
    upstream = _open_upstream("/chat/stream", {"session_id": None, "message": payload.message})
    if isinstance(upstream, JSONResponse):
        return upstream
    current_event = "message"
    final_turn: dict[str, Any] | None = None
    with upstream:
        while line := upstream.readline():
            decoded = line.decode("utf-8", errors="replace").strip()
            if decoded.startswith("event: "):
                current_event = decoded[7:].strip()
            elif decoded.startswith("data: "):
                try:
                    data = json.loads(decoded[6:])
                except ValueError:
                    continue
                if current_event in {"end", "error"}:
                    final_turn = data
    if final_turn is None:
        raise HTTPException(status_code=502, detail="El agente cerró la respuesta sin evento final.")
    ADVISOR_STATE["last_turn"] = final_turn
    return JSONResponse(status_code=200, content=final_turn)


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=DEMO_PORT)
