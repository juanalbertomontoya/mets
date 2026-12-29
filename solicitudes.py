"""Aplicación WSGI para POST /api/solicitudes. Configuración en LEEME.txt."""
import base64
import binascii
import io
import json
import logging
import os
import re
import smtplib
import ssl
import uuid
import zipfile
from email.message import EmailMessage

RECIPIENTS = {
    "comercial": ("prain@mets.cl", "cmarchant@mets.cl", "jguajardo@mets.cl", "sgodas@mets.cl"),
    "postulaciones": ("sgodas@mets.cl", "prain@mets.cl", "selecciondepersonal@mets.cl"),
}
INTENTS = ("Propuesta comercial", "Reunión", "Demostración")
AREAS = ("Atención al cliente", "Mesa de ayuda y soporte", "Gestión comercial",
         "Operaciones y calidad", "Tecnología", "Otra área")
MAX_FILE = 3 * 1024 * 1024
MAX_BODY = 4 * MAX_FILE // 3 + 32768


def field(data, name, limit):
    value = data.get(name)
    if not isinstance(value, str) or not value.strip() or len(value) > limit:
        raise ValueError("Revisa los campos obligatorios.")
    return value.strip()


def attach_cv(message, cv):
    error = "Adjunta un currículum PDF o DOCX válido de hasta 3 MB."
    if not isinstance(cv, dict):
        raise ValueError(error)
    name = field(cv, "name", 255).lower()
    try:
        raw = base64.b64decode(field(cv, "content", 4 * MAX_FILE // 3), validate=True)
    except (ValueError, binascii.Error):
        raise ValueError(error) from None
    if not raw or len(raw) > MAX_FILE:
        raise ValueError(error)
    if name.endswith(".pdf") and raw.startswith(b"%PDF-"):
        subtype, suffix = "pdf", "pdf"
    elif name.endswith(".docx"):
        try:
            with zipfile.ZipFile(io.BytesIO(raw)) as archive:
                if not {"word/document.xml", "[Content_Types].xml"} <= set(archive.namelist()):
                    raise ValueError(error)
        except zipfile.BadZipFile:
            raise ValueError(error) from None
        subtype, suffix = "vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"
    else:
        raise ValueError(error)
    message.add_attachment(raw, maintype="application", subtype=subtype, filename="curriculum." + suffix)


def prepare(data, reference):
    if not isinstance(data, dict) or data.get("consent") != "on":
        raise ValueError("Comprueba los campos y la autorización de uso de datos.")
    kind = field(data, "kind", 16)
    if kind not in RECIPIENTS:
        raise ValueError("Selecciona un formulario válido.")
    email = field(data, "email", 180)
    if not re.fullmatch(r"[^\s@<>(),;:\x00-\x1f]+@[^\s@<>(),;:\x00-\x1f]+\.[^\s@<>(),;:\x00-\x1f]+", email):
        raise ValueError("Revisa el correo electrónico.")
    name = field(data, "name", 180)
    if kind == "comercial":
        label = field(data, "intent", 50)
        if label not in INTENTS:
            raise ValueError("Elige el motivo de la solicitud.")
        detail = "Teléfono: " + field(data, "phone", 180) + "\n\n" + field(data, "message", 3000)
    else:
        area = field(data, "area", 80)
        if area not in AREAS:
            raise ValueError("Selecciona un área de interés.")
        label, detail = "Postulación", "Área: " + area
    message = EmailMessage()
    message["Subject"] = f"[{reference}] {label}"
    message["Reply-To"] = email
    message["To"] = ", ".join(RECIPIENTS[kind])
    message.set_content(f"{label}\nReferencia: {reference}\nNombre: {name}\nCorreo: {email}\n"
                        f"{detail}\n\nUso de datos autorizado para esta solicitud.")
    if kind == "postulaciones":
        attach_cv(message, data.get("cv"))
    return message, RECIPIENTS[kind]


def deliver(message, recipients):
    message["From"] = os.environ["METS_MAIL_FROM"]
    host = os.environ["METS_SMTP_HOST"]
    with smtplib.SMTP(host, int(os.environ.get("METS_SMTP_PORT", "587")), timeout=25) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        if os.environ.get("METS_SMTP_USER"):
            smtp.login(os.environ["METS_SMTP_USER"], os.environ["METS_SMTP_PASSWORD"])
        refused = smtp.send_message(message, to_addrs=recipients)
        if refused:
            logging.warning("Distribución parcial de %s. Revisar transporte interno: %s",
                            message["Subject"], ", ".join(refused))


def application(environ, start_response):
    def reply(status, **fields):
        raw = json.dumps(fields, ensure_ascii=False).encode()
        start_response(status, [("Content-Type", "application/json; charset=utf-8"),
                                ("Cache-Control", "no-store"), ("Content-Length", str(len(raw)))])
        return [raw]
    if environ.get("REQUEST_METHOD") != "POST":
        return reply("405 Method Not Allowed", error="Se requiere POST.")
    if environ.get("CONTENT_TYPE", "").split(";")[0] != "application/json":
        return reply("415 Unsupported Media Type", error="Formato de solicitud no válido.")
    try:
        length = int(environ.get("CONTENT_LENGTH") or "0")
        if not 0 < length <= MAX_BODY:
            return reply("413 Payload Too Large", error="El contenido supera el límite o está vacío.")
        data = json.loads(environ["wsgi.input"].read(length))
        reference = "METS-" + uuid.uuid4().hex[:12].upper()
        message, recipients = prepare(data, reference)
    except (ValueError, UnicodeError, RecursionError):
        return reply("400 Bad Request", error="Revisa los datos obligatorios y el formato del currículum.")
    try:
        deliver(message, recipients)
    except (KeyError, OSError, smtplib.SMTPException, ValueError):
        logging.error("No se pudo confirmar el envío de %s.", reference)
        return reply("503 Service Unavailable", error="No se pudo confirmar el envío. Referencia: " + reference)
    return reply("200 OK", reference=reference)
