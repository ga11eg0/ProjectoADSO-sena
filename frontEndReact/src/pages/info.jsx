import { useState } from "react";

function Info() {
    const currentYear = new Date().getFullYear()
    const [year, setYear] = useState(currentYear)
    const [status, setStatus] = useState("")

    async function generateReport() {
        if (!year || year < 2000 || year > currentYear) {
            setStatus("Ingrese un año válido.")
            return
        }

        setStatus("Generando informe...")

        try {
            const respuesta = await fetch(`/api/report?year=${year}`, {
                method: "GET",
                credentials: "include"
            })

            const type = respuesta.headers.get("Content-Type") || ""

            // if the server answers with JSON, it is a message (error or info), not a file
            if (type.includes("application/json")) {
                const data = await respuesta.json()
                setStatus(data.msg || "No se pudo generar el informe.")
                return
            }

            if (!respuesta.ok) {
                setStatus("No se pudo generar el informe.")
                return
            }

            // otherwise it is a file: download it
            const blob = await respuesta.blob()
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `informe_${year}`
            a.click()
            URL.revokeObjectURL(url)
            setStatus("Informe generado.")
        } catch (error) {
            setStatus("Error al conectar con el servidor.")
        }
    }

    return (
        <div>
            <label htmlFor="year">Año</label>
            <input
                type="number"
                id="year"
                min="2000"
                max={currentYear}
                value={year}
                onChange={(e) => setYear(e.target.value)}
            />
            <button type="button" onClick={generateReport}>Generar informe</button>
            <div id="reportStatus">{status}</div>
        </div>
    )
}

export default Info;