import express from "express"
import {
  addPatient,
  getPatients,
  getPatientById,
  updateVitals,
  addMedication,
  deleteMedication,
  updateMedication,
  addTest,
  deleteTest,
  updateTest,
  markMedicationTaken,
  getMedicationLogs,
  getPatientByUserId
} from "../controllers/patientController.js"

const router = express.Router()

router.post("/patients", addPatient)
router.get("/patients", getPatients)
router.get("/patients/:id", getPatientById)

router.put("/patients/:id/vitals", updateVitals)

router.post("/patients/:id/medications", addMedication)
router.delete("/patients/:id/medications/:medId", deleteMedication)
router.put("/patients/:id/medications/:medId", updateMedication)

router.post("/patients/:id/tests", addTest)
router.delete("/patients/:id/tests/:testId", deleteTest)
router.put("/patients/:id/tests/:testId", updateTest)

router.post("/patients/:id/take-medication", markMedicationTaken)
router.get("/patients/:id/medication-logs", getMedicationLogs)

router.get("/patients/user/:userId", getPatientByUserId)

export default router


