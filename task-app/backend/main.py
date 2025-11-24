from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uuid

app = FastAPI(title="Task Manager API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    completed: bool = False
    priority: str = "medium"  # low, medium, high

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[str] = None

class Task(TaskBase):
    id: str
    created_at: str
    updated_at: str

# In-memory database
tasks_db = {}

@app.get("/")
async def root():
    return {
        "message": "Task Manager API",
        "version": "1.0.0",
        "endpoints": {
            "tasks": "/api/tasks",
            "health": "/health"
        }
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.get("/api/tasks", response_model=List[Task])
async def get_tasks(completed: Optional[bool] = None):
    """Get all tasks, optionally filtered by completion status"""
    tasks = list(tasks_db.values())
    if completed is not None:
        tasks = [t for t in tasks if t["completed"] == completed]
    return sorted(tasks, key=lambda x: x["created_at"], reverse=True)

@app.get("/api/tasks/{task_id}", response_model=Task)
async def get_task(task_id: str):
    """Get a specific task by ID"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    return tasks_db[task_id]

@app.post("/api/tasks", response_model=Task, status_code=201)
async def create_task(task: TaskCreate):
    """Create a new task"""
    task_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    
    new_task = {
        "id": task_id,
        "title": task.title,
        "description": task.description,
        "completed": task.completed,
        "priority": task.priority,
        "created_at": now,
        "updated_at": now
    }
    
    tasks_db[task_id] = new_task
    return new_task

@app.put("/api/tasks/{task_id}", response_model=Task)
async def update_task(task_id: str, task: TaskUpdate):
    """Update an existing task"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    
    existing_task = tasks_db[task_id]
    update_data = task.dict(exclude_unset=True)
    
    for field, value in update_data.items():
        existing_task[field] = value
    
    existing_task["updated_at"] = datetime.now().isoformat()
    tasks_db[task_id] = existing_task
    
    return existing_task

@app.delete("/api/tasks/{task_id}")
async def delete_task(task_id: str):
    """Delete a task"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    
    deleted_task = tasks_db.pop(task_id)
    return {"message": "Task deleted successfully", "task": deleted_task}

@app.post("/api/tasks/{task_id}/toggle")
async def toggle_task(task_id: str):
    """Toggle task completion status"""
    if task_id not in tasks_db:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task = tasks_db[task_id]
    task["completed"] = not task["completed"]
    task["updated_at"] = datetime.now().isoformat()
    
    return task

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
