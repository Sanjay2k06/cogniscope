from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import PyPDF2
import io
import numpy as np
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage
import bcrypt
import jwt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize embedding model
embedding_model = SentenceTransformer('all-mpnet-base-v2')

# JWT settings
JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALGORITHM = os.environ['JWT_ALGORITHM']
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ['ACCESS_TOKEN_EXPIRE_MINUTES'])

security = HTTPBearer()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    hashed_password: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: Optional[str] = None
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None

class Document(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    filename: str
    title: Optional[str] = None
    authors: Optional[List[str]] = None
    year: Optional[int] = None
    status: str = "processing"  # processing, completed, failed
    total_chunks: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Chunk(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    document_id: str
    project_id: str
    text: str
    chunk_index: int
    embedding: List[float]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    project_id: str
    role: str  # user or assistant
    content: str
    citations: Optional[List[Dict[str, Any]]] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str

# Helper functions
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    try:
        pdf_file = io.BytesIO(pdf_bytes)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        logging.error(f"Error extracting PDF: {e}")
        return ""

def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
    chunks = []
    start = 0
    text_length = len(text)
    
    while start < text_length:
        end = start + chunk_size
        chunk = text[start:end]
        if chunk.strip():
            chunks.append(chunk)
        start = end - overlap
    
    return chunks

async def process_document_background(document_id: str, pdf_bytes: bytes, project_id: str):
    try:
        # Extract text
        text = extract_text_from_pdf(pdf_bytes)
        if not text:
            await db.documents.update_one(
                {"id": document_id},
                {"$set": {"status": "failed"}}
            )
            return
        
        # Chunk text
        text_chunks = chunk_text(text)
        
        # Generate embeddings and store chunks
        for idx, chunk_text in enumerate(text_chunks):
            embedding = embedding_model.encode(chunk_text).tolist()
            chunk = Chunk(
                document_id=document_id,
                project_id=project_id,
                text=chunk_text,
                chunk_index=idx,
                embedding=embedding
            )
            chunk_dict = chunk.model_dump()
            chunk_dict['created_at'] = chunk_dict['created_at'].isoformat()
            await db.chunks.insert_one(chunk_dict)
        
        # Update document status
        await db.documents.update_one(
            {"id": document_id},
            {"$set": {"status": "completed", "total_chunks": len(text_chunks)}}
        )
    except Exception as e:
        logging.error(f"Error processing document {document_id}: {e}")
        await db.documents.update_one(
            {"id": document_id},
            {"$set": {"status": "failed"}}
        )

# Auth routes
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_create: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_create.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password
    hashed_password = bcrypt.hashpw(user_create.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    # Create user
    user = User(
        email=user_create.email,
        name=user_create.name,
        hashed_password=hashed_password
    )
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    # Create access token
    access_token = create_access_token(data={"sub": user.id})
    
    return TokenResponse(
        access_token=access_token,
        user={"id": user.id, "email": user.email, "name": user.name}
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(user_login: UserLogin):
    user = await db.users.find_one({"email": user_login.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify password
    if not bcrypt.checkpw(user_login.password.encode('utf-8'), user['hashed_password'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Create access token
    access_token = create_access_token(data={"sub": user['id']})
    
    return TokenResponse(
        access_token=access_token,
        user={"id": user['id'], "email": user['email'], "name": user['name']}
    )

# Project routes
@api_router.post("/projects", response_model=Project)
async def create_project(project_create: ProjectCreate, current_user: dict = Depends(get_current_user)):
    project = Project(
        name=project_create.name,
        description=project_create.description,
        user_id=current_user['id']
    )
    project_dict = project.model_dump()
    project_dict['created_at'] = project_dict['created_at'].isoformat()
    project_dict['updated_at'] = project_dict['updated_at'].isoformat()
    await db.projects.insert_one(project_dict)
    return project

@api_router.get("/projects", response_model=List[Project])
async def get_projects(current_user: dict = Depends(get_current_user)):
    projects = await db.projects.find({"user_id": current_user['id']}, {"_id": 0}).to_list(1000)
    for project in projects:
        if isinstance(project.get('created_at'), str):
            project['created_at'] = datetime.fromisoformat(project['created_at'])
        if isinstance(project.get('updated_at'), str):
            project['updated_at'] = datetime.fromisoformat(project['updated_at'])
    return projects

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str, current_user: dict = Depends(get_current_user)):
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    if isinstance(project.get('created_at'), str):
        project['created_at'] = datetime.fromisoformat(project['created_at'])
    if isinstance(project.get('updated_at'), str):
        project['updated_at'] = datetime.fromisoformat(project['updated_at'])
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str, current_user: dict = Depends(get_current_user)):
    result = await db.projects.delete_one({"id": project_id, "user_id": current_user['id']})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    # Delete related documents and chunks
    await db.documents.delete_many({"project_id": project_id})
    await db.chunks.delete_many({"project_id": project_id})
    await db.chat_messages.delete_many({"project_id": project_id})
    return {"message": "Project deleted successfully"}

# Document routes
@api_router.post("/projects/{project_id}/documents")
async def upload_document(
    project_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    # Verify project ownership
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check file type
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    # Read file
    pdf_bytes = await file.read()
    
    # Create document
    document = Document(
        project_id=project_id,
        filename=file.filename,
        title=file.filename.replace('.pdf', ''),
        status="processing"
    )
    document_dict = document.model_dump()
    document_dict['created_at'] = document_dict['created_at'].isoformat()
    await db.documents.insert_one(document_dict)
    
    # Process document in background
    asyncio.create_task(process_document_background(document.id, pdf_bytes, project_id))
    
    return document

@api_router.get("/projects/{project_id}/documents", response_model=List[Document])
async def get_documents(project_id: str, current_user: dict = Depends(get_current_user)):
    # Verify project ownership
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    documents = await db.documents.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    for doc in documents:
        if isinstance(doc.get('created_at'), str):
            doc['created_at'] = datetime.fromisoformat(doc['created_at'])
    return documents

@api_router.delete("/projects/{project_id}/documents/{document_id}")
async def delete_document(project_id: str, document_id: str, current_user: dict = Depends(get_current_user)):
    # Verify project ownership
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    result = await db.documents.delete_one({"id": document_id, "project_id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete related chunks
    await db.chunks.delete_many({"document_id": document_id})
    
    return {"message": "Document deleted successfully"}

# Chat routes
@api_router.post("/projects/{project_id}/chat")
async def chat(project_id: str, chat_request: ChatRequest, current_user: dict = Depends(get_current_user)):
    # Verify project ownership
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Save user message
    user_message = ChatMessage(
        project_id=project_id,
        role="user",
        content=chat_request.message
    )
    user_msg_dict = user_message.model_dump()
    user_msg_dict['created_at'] = user_msg_dict['created_at'].isoformat()
    await db.chat_messages.insert_one(user_msg_dict)
    
    # Generate query embedding
    query_embedding = embedding_model.encode(chat_request.message).tolist()
    
    # Retrieve relevant chunks
    chunks = await db.chunks.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    
    if not chunks:
        assistant_message = ChatMessage(
            project_id=project_id,
            role="assistant",
            content="No documents have been uploaded yet. Please upload some PDFs to start analyzing.",
            citations=[]
        )
        assistant_msg_dict = assistant_message.model_dump()
        assistant_msg_dict['created_at'] = assistant_msg_dict['created_at'].isoformat()
        await db.chat_messages.insert_one(assistant_msg_dict)
        return assistant_message
    
    # Calculate similarity scores
    chunk_embeddings = np.array([chunk['embedding'] for chunk in chunks])
    query_embedding_array = np.array([query_embedding])
    similarities = cosine_similarity(query_embedding_array, chunk_embeddings)[0]
    
    # Get top 5 chunks
    top_indices = np.argsort(similarities)[-5:][::-1]
    top_chunks = [chunks[i] for i in top_indices]
    
    # Build context
    context = "\n\n".join([f"[Document {i+1}]\n{chunk['text']}" for i, chunk in enumerate(top_chunks)])
    
    # Generate response using LLM
    try:
        llm_chat = LlmChat(
            api_key=os.environ['EMERGENT_LLM_KEY'],
            session_id=f"project_{project_id}",
            system_message="You are an AI research assistant for literature review. Answer questions based on the provided document excerpts. Always cite which document number you're referencing."
        ).with_model("openai", "gpt-5.1")
        
        user_prompt = f"Context from research papers:\n{context}\n\nUser question: {chat_request.message}\n\nProvide a comprehensive answer with citations."
        response = await llm_chat.send_message(UserMessage(text=user_prompt))
        
        # Prepare citations
        citations = []
        for i, chunk in enumerate(top_chunks):
            doc = await db.documents.find_one({"id": chunk['document_id']}, {"_id": 0})
            if doc:
                citations.append({
                    "document_id": chunk['document_id'],
                    "document_title": doc.get('title', 'Untitled'),
                    "chunk_index": chunk['chunk_index'],
                    "text": chunk['text'][:200] + "..."
                })
        
        # Save assistant message
        assistant_message = ChatMessage(
            project_id=project_id,
            role="assistant",
            content=response,
            citations=citations
        )
        assistant_msg_dict = assistant_message.model_dump()
        assistant_msg_dict['created_at'] = assistant_msg_dict['created_at'].isoformat()
        await db.chat_messages.insert_one(assistant_msg_dict)
        
        return assistant_message
    except Exception as e:
        logging.error(f"Error generating response: {e}")
        raise HTTPException(status_code=500, detail="Error generating response")

@api_router.get("/projects/{project_id}/chat", response_model=List[ChatMessage])
async def get_chat_history(project_id: str, current_user: dict = Depends(get_current_user)):
    # Verify project ownership
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    messages = await db.chat_messages.find({"project_id": project_id}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    for msg in messages:
        if isinstance(msg.get('created_at'), str):
            msg['created_at'] = datetime.fromisoformat(msg['created_at'])
    return messages

# Analytics routes
@api_router.get("/projects/{project_id}/analytics")
async def get_analytics(project_id: str, current_user: dict = Depends(get_current_user)):
    # Verify project ownership
    project = await db.projects.find_one({"id": project_id, "user_id": current_user['id']})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get document stats
    documents = await db.documents.find({"project_id": project_id}, {"_id": 0}).to_list(1000)
    total_documents = len(documents)
    completed_documents = len([d for d in documents if d['status'] == 'completed'])
    processing_documents = len([d for d in documents if d['status'] == 'processing'])
    
    # Get chunk count
    total_chunks = await db.chunks.count_documents({"project_id": project_id})
    
    # Get chat count
    total_chats = await db.chat_messages.count_documents({"project_id": project_id, "role": "user"})
    
    return {
        "total_documents": total_documents,
        "completed_documents": completed_documents,
        "processing_documents": processing_documents,
        "total_chunks": total_chunks,
        "total_chats": total_chats,
        "documents": documents
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()