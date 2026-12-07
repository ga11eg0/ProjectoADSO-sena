import { useState } from "react";

function LogIn({ onLogin, errorMsg }) {
  const [credenciales, setCredenciales] = useState({ user: "", pwd: "" })

  function actualizarCampo(e) {
    setCredenciales({ ...credenciales, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    onLogin(credenciales.user, credenciales.pwd)
  }

  return (
    <form id="login" onSubmit={handleSubmit}>
      <div id="u">
        <label htmlFor="user">user </label>
        <input type="text" name="user" id="user" onChange={actualizarCampo} placeholder="Username" required />
      </div>
      <div id="p">
        <label htmlFor="pwd">password </label>
        <input type="password" name="pwd" id="pwd" onChange={actualizarCampo} placeholder="Password" required />
      </div>
      <button type="submit" id="btn-log">login</button>
      <div id="message">{errorMsg}</div>
    </form>
  )
}

export default LogIn;