import supabase from "../config/supabase.js"

export const addPatient = async (req, res) => {
    const {
        name,
        age,
        gender,
        blood,
        contact,
        height,
        weight,
        bmi,
        user_id,
        vitals,
        medications,
        upcomingTests
    } = req.body


    const { data: patientData, error: patientError } = await supabase
        .from("patients")
        .insert([
            {
                name,
                age,
                gender,
                blood,
                contact,
                height,
                weight,
                bmi,
                user_id
            }
        ])


        .select()
        .single()

    if (patientError) {
        return res.status(400).json({ error: patientError.message })
    }


    const patientId = patientData.id

    await supabase.from("vitals").insert([
        {
            patient_id: patientId,
            blood_sugar: "",
            blood_pressure: "",
            heart_rate: ""
        }
    ])


    if (medications?.length) {
        const meds = medications.map((med) => ({
            patient_id: patientId,
            name: med.name,
            dosage: med.dosage,
            times: med.times
        }))
        await supabase.from("medications").insert(meds)
    }

    if (upcomingTests?.length) {
        const tests = upcomingTests.map((test) => ({
            patient_id: patientId,
            name: test.name,
            date: test.date
        }))
        await supabase.from("upcoming_tests").insert(tests)
    }

    res.json({ message: "Patient created", patientId })
}

export const getPatients = async (req, res) => {
    const { data, error } = await supabase
        .from("patients")
        .select("*")

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json(data)
}

export const getPatientById = async (req, res) => {
    const { id } = req.params

    const { data: patient, error: patientError } = await supabase
        .from("patients")
        .select("*")
        .eq("id", id)
        .single()

    if (patientError) {
        return res.status(404).json({ error: "Patient not found" })
    }

    const { data: vitals } = await supabase
        .from("vitals")
        .select("*")
        .eq("patient_id", id)
        .single()

    const { data: medications } = await supabase
        .from("medications")
        .select("*")
        .eq("patient_id", id)

    const { data: tests } = await supabase
        .from("upcoming_tests")
        .select("*")
        .eq("patient_id", id)

    res.json({
        ...patient,
        vitals: vitals || {},
        medications: medications || [],
        tests: tests || []
    })
}

export const updateVitals = async (req, res) => {
    const { id } = req.params
    const { bloodSugar, bloodPressure, heartRate } = req.body

    const { data, error } = await supabase
        .from("vitals")
        .upsert(
            {
                patient_id: id,
                blood_sugar: bloodSugar,
                blood_pressure: bloodPressure,
                heart_rate: heartRate
            },
            { onConflict: "patient_id" }
        )
        .select()
        .single()

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json(data)
}



export const addMedication = async (req, res) => {
    const { id } = req.params
    const { name, dosage, times } = req.body

    const { data, error } = await supabase
        .from("medications")
        .insert([
            {
                patient_id: id,
                name,
                dosage,
                times
            }
        ])

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Medication added" })
}


export const deleteMedication = async (req, res) => {
    const { medId } = req.params

    const { error } = await supabase
        .from("medications")
        .delete()
        .eq("id", medId)

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Medication deleted" })
}


export const updateMedication = async (req, res) => {
    const { medId } = req.params
    const { name, dosage, times } = req.body

    const { error } = await supabase
        .from("medications")
        .update({
            name,
            dosage,
            times
        })
        .eq("id", medId)

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Medication updated" })
}


export const addTest = async (req, res) => {
    const { id } = req.params
    const { name, date } = req.body

    const { error } = await supabase
        .from("upcoming_tests")
        .insert([
            {
                patient_id: id,
                name,
                date
            }
        ])

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Test added" })
}


export const deleteTest = async (req, res) => {
    const { testId } = req.params

    const { error } = await supabase
        .from("upcoming_tests")
        .delete()
        .eq("id", testId)

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Test deleted" })
}

export const updateTest = async (req, res) => {
    const { testId } = req.params
    const { name, date } = req.body

    const { error } = await supabase
        .from("upcoming_tests")
        .update({ name, date })
        .eq("id", testId)

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Test updated" })
}

export const markMedicationTaken = async (req, res) => {
    const { id } = req.params

    const today = new Date().toISOString().split("T")[0]

    const { error } = await supabase
        .from("medication_logs")
        .insert([
            {
                patient_id: id,
                date: today
            }
        ])

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    res.json({ message: "Medication marked for today" })
}

export const getMedicationLogs = async (req, res) => {
    const { id } = req.params

    const { data, error } = await supabase
        .from("medication_logs")
        .select("date")
        .eq("patient_id", id)

    if (error) {
        return res.status(400).json({ error: error.message })
    }

    const dates = data.map((d) => d.date)

    res.json(dates)
}


export const getPatientByUserId = async (req, res) => {
    const { userId } = req.params

    const { data: patient, error } = await supabase
        .from("patients")
        .select("id")
        .eq("user_id", userId)
        .single()

    if (error) {
        return res.status(404).json({ error: "Patient not found" })
    }

    const patientId = patient.id

    const { data: fullPatient } = await supabase
        .from("patients")
        .select("*")
        .eq("id", patientId)
        .single()

    const { data: vitals } = await supabase
        .from("vitals")
        .select("*")
        .eq("patient_id", patientId)
        .single()

    const { data: medications } = await supabase
        .from("medications")
        .select("*")
        .eq("patient_id", patientId)

    const { data: tests } = await supabase
        .from("upcoming_tests")
        .select("*")
        .eq("patient_id", patientId)

    res.json({
        ...fullPatient,
        vitals: vitals || {},
        medications: medications || [],
        tests: tests || []
    })
}
