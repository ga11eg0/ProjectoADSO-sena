import { useState, useEffect } from "react";

function CantidadRecolectada() {

    const [find, setFind] = useState("")
    const [resultados, setResultados] = useState([])
    const [resultMsg, setResultMsg] = useState("resultados de busqueda....")
    const [currentWorker, setCurrentWorker] = useState({ id: "", nombre: "", cedula: "" })
    const [cantidad, setCantidad] = useState("")
    const [cantidadStatus, setCantidadStatus] = useState("")

    async function getWorkers() {
        try {
            const respuesta = await fetch("/api/personas/", { credentials: "include" })
            const data = await respuesta.json()
            if (data.success === "true") {
                setResultados(data.lista)
                setResultMsg("")
            }
        } catch (error) {
            console.log("error al obtener trabajadores", error)
        }
    }

    useEffect(() => {
        getWorkers()
    }, [])

    async function searchWorker() {
        // empty box -> show the full list again (avoids the crash)
        if (find.trim() === "") { getWorkers(); return }

        if (Number.isNaN(Number(find))) {
            alert("debe ingresar una cedula valida, sin espacios, ni caracteres alfabeticos")
            return
        }

        try {
            const respuesta = await fetch(`/api/personas/${find}`, { credentials: "include" })
            const data = await respuesta.json()

            if (data.success === "true") {
                setResultados(data.result)
                setResultMsg("")
            } else {
                setResultados([])
                setResultMsg(data.msg || "error al buscar")
            }
        } catch (error) {
            setResultMsg("Error al conectar con el servidor")
        }
    }

    function selectWorker(worker) {
        setCurrentWorker({ id: worker.idPersona, nombre: worker.nombre, cedula: worker.cedula })
    }

    function cleanResults() {
        setFind("")
        getWorkers()
    }

    async function registerCantidad() {
        if (!currentWorker.id) { setCantidadStatus("Seleccione un trabajador primero"); return }
        if (!cantidad || Number(cantidad) <= 0) { setCantidadStatus("Ingrese una cantidad válida"); return }

        try {
            const respuesta = await fetch(`/api/cafe/${currentWorker.id}`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ cantidad: Number(cantidad) })
            })
            const data = await respuesta.json()
            setCantidadStatus(data.msg || "error")
            if (data.success === true) setCantidad("")
        } catch (error) {
            setCantidadStatus("Error al conectar con el servidor")
        }
    }

    return (
        <div className="board">
            <div id="search">
                <input type="search" name="find" id="find" value={find} onChange={(e) => setFind(e.target.value)} />
                <button id="search_btn" onClick={searchWorker}>Buscar</button>
                <button id="cln_btn" onClick={cleanResults}>Limpiar</button>
                <div id="result">
                    {resultMsg}
                    {resultados.map((worker) => (
                        <div className="reslt" key={worker.idPersona}>
                            {"id: " + worker.idPersona + " cedula: " + worker.cedula + " nombre: " + worker.nombre}
                            <button onClick={() => selectWorker(worker)}>seleccionar</button>
                        </div>
                    ))}
                </div>
            </div>

            <div id="setP">
                <div id="fullname">{currentWorker.nombre ? "Nombre: " + currentWorker.nombre : "Nombre:"}</div>
                <div id="ced">{currentWorker.cedula ? "Cedula: " + currentWorker.cedula : "Cedula:"}</div>
                <div>Ingrese la cantidad recolectada en kg:</div>
                <input type="number" name="cantidad" id="cantidad" value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
                <button id="regCantidad" onClick={registerCantidad}>Registrar</button>
                <div id="cantidadStatus">{cantidadStatus}</div>
            </div>
        </div>
    )
}

export default CantidadRecolectada;