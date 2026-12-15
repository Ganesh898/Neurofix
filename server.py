from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# 1. CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Data Format
class GameScore(BaseModel):
    patient_name: str
    score: int
    mistakes: int

# 3. Temporary Storage
temp_database = []

# Route 1: Server check karne ke liye
@app.get("/")
def home():
    return {"message": "Neurofix Server ekdum sahi chal raha hai!"}

# Route 2: Game ka score save karne ke liye
@app.post("/save-score")
def save_score(data: GameScore):
    next_level = "Easy" if data.mistakes >= 3 else "Normal"
    record = {
        "patient_name": data.patient_name,
        "score": data.score,
        "mistakes": data.mistakes,
        "next_level": next_level
    }
    temp_database.append(record)
    return {"status": "Data save ho gaya", "result": record}

# Route 3: Caregiver dashboard ko sara data dikhane ke liye
@app.get("/dashboard-data")
def get_dashboard():
    return {"total_games": len(temp_database), "history": temp_database}

# Route 4: Kisi ek record ko delete karna (index 0, 1, 2... se)
@app.delete("/delete-score/{index}")
def delete_score(index: int):
    if index < 0 or index >= len(temp_database):
        raise HTTPException(status_code=404, detail="Ye record nahi mila!")
    deleted_item = temp_database.pop(index)
    return {"status": "Record delete ho gaya", "deleted": deleted_item}

# Route 5: Saara data ek saath delete (reset) karna
@app.delete("/clear-all")
def clear_all():
    temp_database.clear()
    return {"status": "Saara data saaf ho gaya!"}