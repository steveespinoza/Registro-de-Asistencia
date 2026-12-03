export class ErrorEmpleado extends Error {
  constructor(campo, mensaje) {
    super(mensaje)
    this.campo = campo
  }
}

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : ''
}

export function nombreCompleto(empleado) {
  const nombres = texto(empleado.nombres)
  const apellidos = texto(empleado.apellidos)
  return nombres && apellidos ? `${nombres} ${apellidos}` : texto(empleado.nombre)
}

function validarEmpleado(empleados, campos, indiceEditado = -1) {
  const nombres = texto(campos.nombres)
  const apellidos = texto(campos.apellidos)
  const dni = texto(campos.dni)
  const puesto = texto(campos.puesto)

  if (!nombres) {
    throw new ErrorEmpleado('nombres', 'Ingresa los nombres del empleado.')
  }
  if (!apellidos) {
    throw new ErrorEmpleado('apellidos', 'Ingresa los apellidos del empleado.')
  }
  if (!dni) {
    throw new ErrorEmpleado('dni', 'Ingresa el DNI del empleado.')
  }
  if (!/^[0-9]{8}$/.test(dni)) {
    throw new ErrorEmpleado('dni', 'El DNI debe tener exactamente 8 dígitos.')
  }
  if (empleados.some((empleado, indice) => indice !== indiceEditado && empleado.dni.trim() === dni)) {
    throw new ErrorEmpleado('dni', 'Ese DNI ya está registrado.')
  }

  const empleado = { dni, nombres, apellidos }
  if (puesto) empleado.puesto = puesto
  return empleado
}

export function darDeAltaEmpleado(registro, campos) {
  const empleado = validarEmpleado(registro.empleados, campos)
  return { ...registro, empleados: [...registro.empleados, empleado] }
}

export function editarEmpleado(registro, original, campos) {
  const indice = registro.empleados.findIndex(empleado => empleado.dni === original.dni)
  const actual = registro.empleados[indice]
  const camposDelPerfil = ['nombre', 'nombres', 'apellidos', 'puesto']
  if (!actual || camposDelPerfil.some(campo => actual[campo] !== original[campo])) {
    throw new ErrorEmpleado(null, 'El registro cambió. Cierra la edición y vuelve a abrirla.')
  }

  const empleado = validarEmpleado(registro.empleados, campos, indice)
  const empleados = [...registro.empleados]
  empleados[indice] = empleado
  const marcaciones = empleado.dni === original.dni ? registro.marcaciones : registro.marcaciones.map(marcacion =>
    marcacion.dniEmpleado === original.dni ? { ...marcacion, dniEmpleado: empleado.dni } : marcacion,
  )

  return { ...registro, empleados, marcaciones }
}

function normalizarBusqueda(texto) {
  return texto.trim().toLocaleLowerCase('es-PE').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function buscarEmpleados(empleados, consulta) {
  const nombreBuscado = normalizarBusqueda(consulta)
  return empleados.filter(empleado => normalizarBusqueda(nombreCompleto(empleado)).includes(nombreBuscado))
}
