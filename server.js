import express from "express"
import cors from "cors"
import patientRoutes from "./routes/patientRoutes.js"

const app = express()

app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
  res.send("MedCare API running")
})

app.use("/api", patientRoutes)

const PORT = 8000
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
