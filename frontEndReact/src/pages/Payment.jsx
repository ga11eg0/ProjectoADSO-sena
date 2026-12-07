import { useState } from "react";

function Payment() {
    const [date1, setDate1] = useState("")
    const [date2, setDate2] = useState("")
    const [format, setFormat] = useState("")
    const [priceCoffe, setPriceCoffe] = useState(localStorage.getItem("priceCoffe") || "")
    const [table, setTable] = useState("")
    const [status, setStatus] = useState("")

    function validate() {
        if (!date1 || !date2 || !priceCoffe) {
            setStatus("Debe completar las fechas y el precio del café.")
            return false
        }
        if (date1 > date2) {
            setStatus("La fecha inicial no puede ser mayor que la final.")
            return false
        }
        return true
    }

    function savePrice() {
        localStorage.setItem("priceCoffe", priceCoffe)
        setStatus("Precio guardado.")
    }

    // BUTTON 1: only shows the table on screen
    async function preview() {
        if (!validate()) return
        setStatus("Cargando vista previa...")
        setTable("")

        try {
            const query = new URLSearchParams({ date1, date2, priceCoffe }).toString()
            const respuesta = await fetch(`/api/pay?${query}`, { credentials: "include" })
            const data = await respuesta.json()

            if (data.success === true) {
                const htmlDoc = new DOMParser().parseFromString(data.table, "text/html")
                const title = htmlDoc.querySelector("h2")
                const htmlTable = htmlDoc.querySelector("table")

                if (!htmlTable) { setStatus("La respuesta no contiene una tabla válida."); return }
                setTable((title ? title.outerHTML : "") + htmlTable.outerHTML)
                setStatus("")
            } else {
                setStatus(data.msg || "No se pudo generar la vista previa.")
            }
        } catch (error) {
            setStatus("Error al conectar con el servidor.")
        }
    }

    // BUTTON 2: downloads the PDF or Excel file
    async function generate() {
        if (!validate()) return
        if (!format) { setStatus("Seleccione un formato (PDF o Excel)."); return }
        setStatus("Generando archivo...")

        try {
            const respuesta = await fetch("/api/pay", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date1,
                    date2,
                    priceCoffe: Number(priceCoffe),
                    filePdf: format === "pdf",
                    filExcel: format === "excel"
                })
            })

            if (!respuesta.ok) {
                const err = await respuesta.json().catch(() => ({}))
                setStatus(err.msg || "No se pudo generar el archivo.")
                return
            }

            const blob = await respuesta.blob()
            const url = URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = format === "pdf" ? "planilla.pdf" : "planilla.xlsx"
            a.click()
            URL.revokeObjectURL(url)
            setStatus("Archivo generado.")
        } catch (error) {
            setStatus("Error al conectar con el servidor.")
        }
    }

    return (
        <div className="board">
            <div className="paymentControls">

                <div className="range">
                    <div>Seleccione el rango</div>
                    <div>
                        <label htmlFor="from">Desde</label>
                        <input type="date" id="from" value={date1} onChange={(e) => setDate1(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="to">Hasta</label>
                        <input type="date" id="to" value={date2} onChange={(e) => setDate2(e.target.value)} />
                    </div>
                </div>

                <div className="format">
                    <div>Selecciona el formato (solo para Generar):</div>
                    <input type="checkbox" id="pdf" checked={format === "pdf"}
                        onChange={() => setFormat(format === "pdf" ? "" : "pdf")} />
                    <label htmlFor="pdf">PDF</label>
                    <input type="checkbox" id="excel" checked={format === "excel"}
                        onChange={() => setFormat(format === "excel" ? "" : "excel")} />
                    <label htmlFor="excel">EXCEL</label>
                </div>

                <div id="precio">
                    <label htmlFor="precioInput">Precio del café: </label>
                    <input type="number" id="precioInput" value={priceCoffe}
                        onChange={(e) => setPriceCoffe(e.target.value)} />
                    <button type="button" onClick={savePrice}>Guardar</button>
                </div>

                <div id="options">
                    <button type="button" onClick={preview}>Vista previa</button>
                    <button type="button" onClick={generate}>Generar</button>
                </div>
            </div>

            {status && <div id="paymentStatus">{status}</div>}
            <div id="paymentTable" dangerouslySetInnerHTML={{ __html: table }} />
        </div>
    )
}

export default Payment;