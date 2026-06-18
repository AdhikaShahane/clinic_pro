from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import date, time, datetime


# --- User Schemas ---
class UserBase(BaseModel):
    email: str
    username: str
    full_name: str
    role: str = "receptionist"

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# --- Patient Schemas ---
class PatientBase(BaseModel):
    first_name: str
    last_name: str
    email: str
    phone: str
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    emergency_contact: Optional[str] = None

class PatientCreate(PatientBase):
    pass

class PatientUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    emergency_contact: Optional[str] = None

class PatientResponse(PatientBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True


# --- Doctor Schemas ---
class DoctorBase(BaseModel):
    first_name: str
    last_name: str
    email: str
    phone: str
    specialization: str
    license_number: str
    consultation_fee: float = 0.0

class DoctorCreate(DoctorBase):
    pass

class DoctorUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    specialization: Optional[str] = None
    consultation_fee: Optional[float] = None
    is_available: Optional[bool] = None

class DoctorResponse(DoctorBase):
    id: int
    is_available: bool
    created_at: datetime
    class Config:
        from_attributes = True


# --- Schedule Schemas ---
class ScheduleBase(BaseModel):
    doctor_id: int
    day_of_week: str
    start_time: time
    end_time: time
    slot_duration_minutes: int = 30
    max_patients: int = 10

class ScheduleCreate(ScheduleBase):
    pass

class ScheduleResponse(ScheduleBase):
    id: int
    class Config:
        from_attributes = True


# --- Appointment Schemas ---
class AppointmentBase(BaseModel):
    patient_id: int
    doctor_id: int
    appointment_date: date
    appointment_time: time
    appointment_type: str = "consultation"
    notes: Optional[str] = None

class AppointmentCreate(AppointmentBase):
    pass

class AppointmentUpdate(BaseModel):
    appointment_date: Optional[date] = None
    appointment_time: Optional[time] = None
    status: Optional[str] = None
    notes: Optional[str] = None

class AppointmentResponse(AppointmentBase):
    id: int
    status: str
    reminder_sent: bool
    created_at: datetime
    patient: Optional[PatientResponse] = None
    doctor: Optional[DoctorResponse] = None
    class Config:
        from_attributes = True


# --- Medical Record Schemas ---
class MedicalRecordBase(BaseModel):
    patient_id: int
    appointment_id: Optional[int] = None
    diagnosis: Optional[str] = None
    prescription: Optional[str] = None
    notes: Optional[str] = None
    vitals_bp: Optional[str] = None
    vitals_temp: Optional[str] = None
    vitals_pulse: Optional[str] = None
    vitals_weight: Optional[str] = None

class MedicalRecordCreate(MedicalRecordBase):
    pass

class MedicalRecordUpdate(BaseModel):
    diagnosis: Optional[str] = None
    prescription: Optional[str] = None
    notes: Optional[str] = None
    vitals_bp: Optional[str] = None
    vitals_temp: Optional[str] = None
    vitals_pulse: Optional[str] = None
    vitals_weight: Optional[str] = None

class MedicalRecordResponse(MedicalRecordBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True


# --- Dashboard Stats ---
class DashboardStats(BaseModel):
    total_patients: int
    total_doctors: int
    today_appointments: int
    pending_appointments: int
    completed_today: int
    upcoming_appointments: List[AppointmentResponse] = []
