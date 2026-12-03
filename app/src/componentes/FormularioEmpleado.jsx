import { useEffect, useRef, useState } from 'react'
import { ErrorEmpleado } from '../dominio/empleados.js'
import EncabezadoPanel from './EncabezadoPanel.jsx'

const CAMPOS_EMPLEADO = [
  { campo: 'nombres', etiqueta: 'Nombres', requerido: true },
  { campo: 'apellidos', etiqueta: 'Apellidos', requerido: true },
  { campo: 'dni', etiqueta: 'DNI', requerido: true, inputMode: 'numeric' },
  { campo: 'puesto', etiqueta: 'Puesto (opcional)' },
]

export default function FormularioEmpleado({ disponible = true, empleado, onGuardar, onCerrar }) {
  const [error, setError] = useState(null)
  const [confirmacion, setConfirmacion] = useState('')
  const [guardando, setGuardando] = useState(false)
  const dialogo = useRef(null)
  const editando = Boolean(empleado)
  const usaNombreCompleto = editando && !(empleado.nombres && empleado.apellidos)
  const iniciales = usaNombreCompleto ? { ...empleado, nombres: empleado.nombre, apellidos: '' } : empleado
  const prefijo = editando ? 'editar-' : ''
  const errorId = editando ? 'error-edicion' : 'error-alta'

  useEffect(() => {
    if (dialogo.current && !dialogo.current.open) dialogo.current.showModal()
  }, [])

  function limpiarMensajes() {
    setError(null)
    setConfirmacion('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    if (!disponible || guardando) return

    const formulario = evento.currentTarget
    const campos = Object.fromEntries(new FormData(formulario))
    limpiarMensajes()
    setGuardando(true)

    try {
      await onGuardar(campos)
      if (editando) {
        dialogo.current?.close()
      } else {
        formulario.reset()
        setConfirmacion('Empleado registrado.')
      }
    } catch (fallo) {
      if (fallo instanceof ErrorEmpleado) {
        setError({ campo: fallo.campo, mensaje: fallo.message })
        if (fallo.campo) formulario.elements.namedItem(fallo.campo)?.focus()
      } else {
        setError({ mensaje: editando
          ? 'No se pudieron guardar los cambios. Inténtalo de nuevo.'
          : 'No se pudo guardar el alta. Inténtalo de nuevo.' })
      }
    } finally {
      setGuardando(false)
    }
  }

  const formulario = (
    <form className="formulario" onSubmit={guardar} onChange={limpiarMensajes} noValidate>
      {usaNombreCompleto && (
        <p className="formulario__ayuda">Este registro tiene el nombre completo en un solo campo. Separa los nombres y apellidos para guardar.</p>
      )}
      <div className="campos-formulario">
        {CAMPOS_EMPLEADO.map(({ campo, etiqueta, requerido, inputMode }) => {
          const invalido = error?.campo === campo
          const campoId = prefijo + campo
          const descripcion = [campo === 'dni' && `${campoId}-ayuda`, invalido && errorId].filter(Boolean).join(' ')
          return (
            <div className="campo" key={campo}>
              <label htmlFor={campoId}>{etiqueta}</label>
              <input
                className="control"
                id={campoId}
                name={campo}
                type="text"
                inputMode={inputMode}
                autoComplete="off"
                defaultValue={iniciales?.[campo] ?? ''}
                required={requerido}
                readOnly={guardando}
                aria-invalid={invalido}
                aria-describedby={descripcion || undefined}
              />
              {campo === 'dni' && <p className="formulario__ayuda" id={`${campoId}-ayuda`}>8 dígitos</p>}
            </div>
          )
        })}
      </div>

      <div className="formulario__acciones">
        {editando && (
          <button type="button" className="control boton" disabled={guardando} onClick={() => dialogo.current?.close()}>
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="control boton boton--principal"
          disabled={!disponible}
          aria-disabled={guardando || undefined}
        >
          {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar empleado'}
        </button>
      </div>

      <div>
        <p id={errorId} className="mensaje mensaje--error" role="alert">{error?.mensaje}</p>
        {!editando && <p className="mensaje mensaje--exito" role="status">{confirmacion}</p>}
      </div>
    </form>
  )

  if (editando) {
    return (
      <dialog
        ref={dialogo}
        className="panel panel--alta dialogo-empleado"
        aria-labelledby="titulo-edicion"
        onCancel={evento => {
          if (guardando) evento.preventDefault()
        }}
        onClose={onCerrar}
      >
        <EncabezadoPanel id="titulo-edicion" icono="editar">Editar empleado</EncabezadoPanel>
        {formulario}
      </dialog>
    )
  }

  return (
    <section className="panel panel--alta" aria-labelledby="titulo-alta">
      <EncabezadoPanel id="titulo-alta" icono="registro">Registrar empleado</EncabezadoPanel>
      {formulario}
    </section>
  )
}
