from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime, date, time, timedelta
from typing import List, Optional
import models, schemas, auth
from database import engine, get_db, Base

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Clinic Management System", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==================== AUTH ROUTES ====================

@app.post("/api/auth/register", response_model=schemas.Token)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(
        (models.User.username == user.username) | (models.User.email == user.email)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")
    db_user = models.User(
        email=user.email, username=user.username, full_name=user.full_name,
        role=user.role, hashed_password=auth.get_password_hash(user.password)
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    token = auth.create_access_token(data={"sub": db_user.username})
    return {"access_token": token, "token_type": "bearer", "user": db_user}


@app.post("/api/auth/login", response_model=schemas.Token)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = auth.create_access_token(data={"sub": db_user.username})
    return {"access_token": token, "token_type": "bearer", "user": db_user}


@app.get("/api/auth/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user


# ==================== PATIENT ROUTES ====================

@app.get("/api/patients", response_model=List[schemas.PatientResponse])
def get_patients(skip: int = 0, limit: int = 100, search: str = "",
                 db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    q = db.query(models.Patient)
    if search:
        q = q.filter(
            (models.Patient.first_name.ilike(f"%{search}%")) |
            (models.Patient.last_name.ilike(f"%{search}%")) |
            (models.Patient.email.ilike(f"%{search}%")) |
            (models.Patient.phone.ilike(f"%{search}%"))
        )
    return q.offset(skip).limit(limit).all()


@app.get("/api/patients/{patient_id}", response_model=schemas.PatientResponse)
def get_patient(patient_id: int, db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@app.post("/api/patients", response_model=schemas.PatientResponse, status_code=201)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(get_db),
                   _: models.User = Depends(auth.get_current_user)):
    existing = db.query(models.Patient).filter(models.Patient.email == patient.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Patient with this email already exists")
    db_patient = models.Patient(**patient.model_dump())
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


@app.put("/api/patients/{patient_id}", response_model=schemas.PatientResponse)
def update_patient(patient_id: int, patient: schemas.PatientUpdate, db: Session = Depends(get_db),
                   _: models.User = Depends(auth.get_current_user)):
    db_patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    for key, value in patient.model_dump(exclude_unset=True).items():
        setattr(db_patient, key, value)
    db.commit()
    db.refresh(db_patient)
    return db_patient


@app.delete("/api/patients/{patient_id}")
def delete_patient(patient_id: int, db: Session = Depends(get_db),
                   _: models.User = Depends(auth.get_current_user)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    db.delete(patient)
    db.commit()
    return {"message": "Patient deleted"}


# ==================== DOCTOR ROUTES ====================

@app.get("/api/doctors", response_model=List[schemas.DoctorResponse])
def get_doctors(skip: int = 0, limit: int = 100, search: str = "", specialization: str = "",
                db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    q = db.query(models.Doctor)
    if search:
        q = q.filter(
            (models.Doctor.first_name.ilike(f"%{search}%")) |
            (models.Doctor.last_name.ilike(f"%{search}%")) |
            (models.Doctor.email.ilike(f"%{search}%"))
        )
    if specialization:
        q = q.filter(models.Doctor.specialization == specialization)
    return q.offset(skip).limit(limit).all()


@app.get("/api/doctors/{doctor_id}", response_model=schemas.DoctorResponse)
def get_doctor(doctor_id: int, db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


@app.post("/api/doctors", response_model=schemas.DoctorResponse, status_code=201)
def create_doctor(doctor: schemas.DoctorCreate, db: Session = Depends(get_db),
                  _: models.User = Depends(auth.get_current_user)):
    existing = db.query(models.Doctor).filter(
        (models.Doctor.email == doctor.email) | (models.Doctor.license_number == doctor.license_number)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Doctor with this email or license already exists")
    db_doctor = models.Doctor(**doctor.model_dump())
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


@app.put("/api/doctors/{doctor_id}", response_model=schemas.DoctorResponse)
def update_doctor(doctor_id: int, doctor: schemas.DoctorUpdate, db: Session = Depends(get_db),
                  _: models.User = Depends(auth.get_current_user)):
    db_doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    for key, value in doctor.model_dump(exclude_unset=True).items():
        setattr(db_doctor, key, value)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


@app.delete("/api/doctors/{doctor_id}")
def delete_doctor(doctor_id: int, db: Session = Depends(get_db),
                  _: models.User = Depends(auth.get_current_user)):
    doctor = db.query(models.Doctor).filter(models.Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    db.delete(doctor)
    db.commit()
    return {"message": "Doctor deleted"}


# ==================== SCHEDULE ROUTES ====================

@app.get("/api/doctors/{doctor_id}/schedules", response_model=List[schemas.ScheduleResponse])
def get_doctor_schedules(doctor_id: int, db: Session = Depends(get_db),
                         _: models.User = Depends(auth.get_current_user)):
    return db.query(models.DoctorSchedule).filter(models.DoctorSchedule.doctor_id == doctor_id).all()


@app.post("/api/schedules", response_model=schemas.ScheduleResponse, status_code=201)
def create_schedule(schedule: schemas.ScheduleCreate, db: Session = Depends(get_db),
                    _: models.User = Depends(auth.get_current_user)):
    db_schedule = models.DoctorSchedule(**schedule.model_dump())
    db.add(db_schedule)
    db.commit()
    db.refresh(db_schedule)
    return db_schedule


@app.delete("/api/schedules/{schedule_id}")
def delete_schedule(schedule_id: int, db: Session = Depends(get_db),
                    _: models.User = Depends(auth.get_current_user)):
    schedule = db.query(models.DoctorSchedule).filter(models.DoctorSchedule.id == schedule_id).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    db.delete(schedule)
    db.commit()
    return {"message": "Schedule deleted"}


# ==================== APPOINTMENT ROUTES ====================

@app.get("/api/appointments", response_model=List[schemas.AppointmentResponse])
def get_appointments(skip: int = 0, limit: int = 100, status_filter: str = "",
                     doctor_id: Optional[int] = None, patient_id: Optional[int] = None,
                     date_from: Optional[date] = None, date_to: Optional[date] = None,
                     db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    q = db.query(models.Appointment)
    if status_filter:
        q = q.filter(models.Appointment.status == status_filter)
    if doctor_id:
        q = q.filter(models.Appointment.doctor_id == doctor_id)
    if patient_id:
        q = q.filter(models.Appointment.patient_id == patient_id)
    if date_from:
        q = q.filter(models.Appointment.appointment_date >= date_from)
    if date_to:
        q = q.filter(models.Appointment.appointment_date <= date_to)
    return q.order_by(models.Appointment.appointment_date.desc(), models.Appointment.appointment_time.desc()).offset(skip).limit(limit).all()


@app.get("/api/appointments/today", response_model=List[schemas.AppointmentResponse])
def get_today_appointments(db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    today = date.today()
    return db.query(models.Appointment).filter(
        models.Appointment.appointment_date == today
    ).order_by(models.Appointment.appointment_time).all()


@app.get("/api/appointments/{appointment_id}", response_model=schemas.AppointmentResponse)
def get_appointment(appointment_id: int, db: Session = Depends(get_db),
                    _: models.User = Depends(auth.get_current_user)):
    appt = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appt


@app.post("/api/appointments", response_model=schemas.AppointmentResponse, status_code=201)
def create_appointment(appointment: schemas.AppointmentCreate, db: Session = Depends(get_db),
                       _: models.User = Depends(auth.get_current_user)):
    # Check doctor and patient exist
    doctor = db.query(models.Doctor).filter(models.Doctor.id == appointment.doctor_id).first()
    patient = db.query(models.Patient).filter(models.Patient.id == appointment.patient_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    db_appt = models.Appointment(**appointment.model_dump())
    db.add(db_appt)
    db.commit()
    db.refresh(db_appt)
    return db_appt


@app.put("/api/appointments/{appointment_id}", response_model=schemas.AppointmentResponse)
def update_appointment(appointment_id: int, appointment: schemas.AppointmentUpdate,
                       db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    db_appt = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not db_appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    for key, value in appointment.model_dump(exclude_unset=True).items():
        setattr(db_appt, key, value)
    db.commit()
    db.refresh(db_appt)
    return db_appt


@app.delete("/api/appointments/{appointment_id}")
def delete_appointment(appointment_id: int, db: Session = Depends(get_db),
                       _: models.User = Depends(auth.get_current_user)):
    appt = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    db.delete(appt)
    db.commit()
    return {"message": "Appointment deleted"}


# ==================== MEDICAL RECORD ROUTES ====================

@app.get("/api/records", response_model=List[schemas.MedicalRecordResponse])
def get_records(patient_id: Optional[int] = None, skip: int = 0, limit: int = 100,
                db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    q = db.query(models.MedicalRecord)
    if patient_id:
        q = q.filter(models.MedicalRecord.patient_id == patient_id)
    return q.order_by(models.MedicalRecord.created_at.desc()).offset(skip).limit(limit).all()


@app.get("/api/records/{record_id}", response_model=schemas.MedicalRecordResponse)
def get_record(record_id: int, db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    record = db.query(models.MedicalRecord).filter(models.MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return record


@app.post("/api/records", response_model=schemas.MedicalRecordResponse, status_code=201)
def create_record(record: schemas.MedicalRecordCreate, db: Session = Depends(get_db),
                  _: models.User = Depends(auth.get_current_user)):
    patient = db.query(models.Patient).filter(models.Patient.id == record.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    db_record = models.MedicalRecord(**record.model_dump())
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record


@app.put("/api/records/{record_id}", response_model=schemas.MedicalRecordResponse)
def update_record(record_id: int, record: schemas.MedicalRecordUpdate, db: Session = Depends(get_db),
                  _: models.User = Depends(auth.get_current_user)):
    db_record = db.query(models.MedicalRecord).filter(models.MedicalRecord.id == record_id).first()
    if not db_record:
        raise HTTPException(status_code=404, detail="Record not found")
    for key, value in record.model_dump(exclude_unset=True).items():
        setattr(db_record, key, value)
    db.commit()
    db.refresh(db_record)
    return db_record


@app.delete("/api/records/{record_id}")
def delete_record(record_id: int, db: Session = Depends(get_db),
                  _: models.User = Depends(auth.get_current_user)):
    record = db.query(models.MedicalRecord).filter(models.MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"message": "Record deleted"}


# ==================== DASHBOARD ====================

@app.get("/api/dashboard/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    today = date.today()
    total_patients = db.query(models.Patient).count()
    total_doctors = db.query(models.Doctor).count()
    today_appointments = db.query(models.Appointment).filter(
        models.Appointment.appointment_date == today
    ).count()
    pending_appointments = db.query(models.Appointment).filter(
        models.Appointment.status == "scheduled",
        models.Appointment.appointment_date >= today
    ).count()
    completed_today = db.query(models.Appointment).filter(
        models.Appointment.appointment_date == today,
        models.Appointment.status == "completed"
    ).count()
    upcoming = db.query(models.Appointment).filter(
        models.Appointment.status == "scheduled",
        models.Appointment.appointment_date >= today
    ).order_by(models.Appointment.appointment_date, models.Appointment.appointment_time).limit(5).all()

    return schemas.DashboardStats(
        total_patients=total_patients, total_doctors=total_doctors,
        today_appointments=today_appointments, pending_appointments=pending_appointments,
        completed_today=completed_today, upcoming_appointments=upcoming
    )


# ==================== SEED DATA ====================

@app.post("/api/seed")
def seed_data(db: Session = Depends(get_db)):
    # Check if already seeded
    if db.query(models.User).count() > 0:
        return {"message": "Database already seeded"}

    # Create admin user
    admin = models.User(
        email="admin@clinic.com", username="admin", full_name="Admin User",
        role="admin", hashed_password=auth.get_password_hash("admin123")
    )
    db.add(admin)

    # Create doctors
    doctors = [
        models.Doctor(first_name="Rajesh", last_name="Sharma", email="rajesh@clinic.com",
                      phone="9876543210", specialization="General Medicine", license_number="DOC001",
                      consultation_fee=500.0),
        models.Doctor(first_name="Priya", last_name="Patel", email="priya@clinic.com",
                      phone="9876543211", specialization="Pediatrics", license_number="DOC002",
                      consultation_fee=600.0),
        models.Doctor(first_name="Anil", last_name="Kumar", email="anil@clinic.com",
                      phone="9876543212", specialization="Orthopedics", license_number="DOC003",
                      consultation_fee=700.0),
        models.Doctor(first_name="Sunita", last_name="Reddy", email="sunita@clinic.com",
                      phone="9876543213", specialization="Dermatology", license_number="DOC004",
                      consultation_fee=550.0),
    ]
    db.add_all(doctors)

    # Create patients
    patients = [
        models.Patient(first_name="Amit", last_name="Verma", email="amit@email.com",
                       phone="9123456789", date_of_birth=date(1990, 5, 15), gender="Male",
                       address="123 MG Road, Mumbai", blood_group="B+", emergency_contact="9123456780"),
        models.Patient(first_name="Neha", last_name="Gupta", email="neha@email.com",
                       phone="9123456790", date_of_birth=date(1985, 8, 22), gender="Female",
                       address="456 Park Street, Delhi", blood_group="O+", emergency_contact="9123456781"),
        models.Patient(first_name="Vikram", last_name="Singh", email="vikram@email.com",
                       phone="9123456791", date_of_birth=date(1978, 3, 10), gender="Male",
                       address="789 Lake View, Bangalore", blood_group="A+", emergency_contact="9123456782"),
        models.Patient(first_name="Meera", last_name="Joshi", email="meera@email.com",
                       phone="9123456792", date_of_birth=date(1995, 12, 1), gender="Female",
                       address="321 Hill Road, Pune", blood_group="AB+", emergency_contact="9123456783"),
    ]
    db.add_all(patients)
    db.commit()

    # Create appointments
    today = date.today()
    appointments = [
        models.Appointment(patient_id=1, doctor_id=1, appointment_date=today,
                           appointment_time=time(9, 0), status="completed", appointment_type="consultation"),
        models.Appointment(patient_id=2, doctor_id=2, appointment_date=today,
                           appointment_time=time(10, 0), status="scheduled", appointment_type="consultation"),
        models.Appointment(patient_id=3, doctor_id=1, appointment_date=today + timedelta(days=1),
                           appointment_time=time(11, 0), status="scheduled", appointment_type="follow_up"),
        models.Appointment(patient_id=4, doctor_id=3, appointment_date=today + timedelta(days=2),
                           appointment_time=time(14, 0), status="scheduled", appointment_type="consultation"),
    ]
    db.add_all(appointments)

    # Create medical records
    records = [
        models.MedicalRecord(patient_id=1, appointment_id=1, diagnosis="Common Cold",
                             prescription="Paracetamol 500mg twice daily for 5 days",
                             notes="Rest advised, follow up if symptoms persist",
                             vitals_bp="120/80", vitals_temp="98.6F", vitals_pulse="72", vitals_weight="70kg"),
    ]
    db.add_all(records)
    db.commit()
    return {"message": "Database seeded successfully"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
