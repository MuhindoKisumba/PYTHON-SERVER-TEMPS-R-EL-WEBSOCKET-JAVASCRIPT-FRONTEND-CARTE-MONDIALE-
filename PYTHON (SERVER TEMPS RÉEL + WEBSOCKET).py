import psycopg2
import json
import asyncio
import websockets

DB_CONFIG = {
    "host": "localhost",
    "database": "logistique",
    "user": "postgres",
    "password": "1234"
}

connected = set()

async def broadcast(message):
    if connected:
        await asyncio.wait([ws.send(message) for ws in connected])

async def handler(websocket, path):
    connected.add(websocket)
    try:
        while True:
            await asyncio.sleep(5)
            # récupère derniers logs critiques
            conn = psycopg2.connect(**DB_CONFIG)
            cur = conn.cursor()
            cur.execute("""
                SELECT utilisateur_id, ip, country, city, action
                FROM logistique.audit_logs
                ORDER BY id DESC LIMIT 10
            """)
            logs = cur.fetchall()
            conn.close()
            # format JSON pour front
            events = [{"user": l[0], "ip": l[1], "country": l[2], "city": l[3], "action": l[4]} for l in logs]
            await broadcast(json.dumps(events))
    finally:
        connected.remove(websocket)

async def main():
    async with websockets.serve(handler, "0.0.0.0", 6789):
        await asyncio.Future()  # run forever

if __name__ == "__main__":
    asyncio.run(main())