import sqlite3
import os
import io
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

app = FastAPI(title="RAG Metrics Dashboard Backend")

# Enable CORS for the Vite frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_PATH = os.getenv("DATABASE_PATH", "metrics.db")

def get_db_connection():
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@app.get("/api/index")
async def get_index():
    try:
        with get_db_connection() as conn:
            rows = conn.execute('SELECT * FROM "index"').fetchall()
            return [dict(row) for row in rows]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/experiment/{table_name}")
async def get_experiment(table_name: str):
    try:
        with get_db_connection() as conn:
            # Validate table_name exists in index to prevent injection
            exists = conn.execute('SELECT 1 FROM "index" WHERE table_name = ?', (table_name,)).fetchone()
            if not exists:
                raise HTTPException(status_code=404, detail=f"Experiment '{table_name}' not found")
            
            rows = conn.execute(f'SELECT * FROM "{table_name}"').fetchall()
            return [dict(row) for row in rows]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/experiment/{table_name}/csv")
async def get_experiment_csv(table_name: str):
    try:
        with get_db_connection() as conn:
            # Validate table_name exists in index to prevent injection
            exists = conn.execute('SELECT 1 FROM "index" WHERE table_name = ?', (table_name,)).fetchone()
            if not exists:
                raise HTTPException(status_code=404, detail=f"Experiment '{table_name}' not found")
            
            df = pd.read_sql_query(f'SELECT * FROM "{table_name}"', conn)
            
            # Export to CSV in memory
            stream = io.StringIO()
            df.to_csv(stream, index=False)
            response = StreamingResponse(
                iter([stream.getvalue()]),
                media_type="text/csv"
            )
            response.headers["Content-Disposition"] = f"attachment; filename={table_name}.csv"
            return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
