# n8n automation engine on HF Spaces (Docker). Node-based image — no Python.
# HF requires the app to listen on 0.0.0.0:7860.
FROM n8nio/n8n:latest

# Map n8n to the HF-required port and bind address.
ENV N8N_PORT=7860
ENV N8N_LISTEN_ADDRESS=0.0.0.0
ENV N8N_PROTOCOL=http
ENV GENERIC_TIMEZONE=Asia/Jakarta

# Persistence note: HF container disk is EPHEMERAL — without an external DB,
# workflows/credentials are lost on rebuild/sleep. Set DB_TYPE=postgresdb via
# HF Space secrets (e.g. Supabase Postgres) for durable storage.

EXPOSE 7860
