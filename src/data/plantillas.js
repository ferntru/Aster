// Catálogo de 60 actividades predeterminadas (10 por categoría).
// Criterio: que sean significativas para la rutina del niño y que se puedan comprobar con UNA foto
// de un objeto o resultado (sin pedir fotos del cuerpo del niño en situaciones privadas).

const p = (bloque, icono, nombre, evidenciaEsperada, estrellas) => ({ bloque, icono, nombre, evidenciaEsperada, estrellas })

export const plantillas = [
  // ---------- Escuela ----------
  p('escuela', 'calculadora', 'Hacer la tarea de matemáticas', 'Tu cuaderno abierto con los ejercicios resueltos.', 3),
  p('escuela', 'libro', 'Leer 15 minutos', 'Tú con el libro abierto en la página que leíste.', 2),
  p('escuela', 'mochila', 'Preparar la mochila para mañana', 'Tu mochila con los cuadernos y útiles del día acomodados.', 2),
  p('escuela', 'lapiz', 'Hacer una plana de escritura', 'La hoja con la plana completa.', 2),
  p('escuela', 'cuaderno', 'Repasar una tabla de multiplicar', 'La tabla escrita completa en tu cuaderno.', 2),
  p('escuela', 'pluma', 'Escribir 5 palabras nuevas', 'Tu hoja con 5 palabras y un dibujo de cada una.', 2),
  p('escuela', 'mundo', 'Colorear un mapa', 'El mapa coloreado y terminado.', 2),
  p('escuela', 'escritorio', 'Ordenar mi escritorio', 'Tu escritorio limpio y con las cosas en su lugar.', 1),
  p('escuela', 'lapiz', 'Sacar punta a mis lápices', 'Tus lápices con punta dentro del estuche.', 1),
  p('escuela', 'regla', 'Terminar la tarea de español', 'Tu cuaderno con la tarea de español terminada.', 3),

  // ---------- Hogar ----------
  p('hogar', 'cama', 'Tender mi cama', 'Tu cama tendida y la almohada en su lugar.', 2),
  p('hogar', 'bloques', 'Recoger mis juguetes', 'Tus juguetes guardados en su caja o repisa.', 2),
  p('hogar', 'ropa', 'Poner la ropa sucia en el cesto', 'Tu ropa sucia dentro del cesto.', 1),
  p('hogar', 'ropa', 'Doblar mi ropa limpia', 'Tu ropa doblada en pilas.', 2),
  p('hogar', 'comida', 'Poner la mesa', 'La mesa con platos, vasos y cubiertos listos.', 2),
  p('hogar', 'plato', 'Llevar mi plato al fregadero', 'Tu plato y vaso dentro del fregadero.', 1),
  p('hogar', 'planta', 'Regar las plantas', 'La maceta con la tierra mojada y tu regadera.', 1),
  p('hogar', 'mascota', 'Dar de comer a mi mascota', 'El plato de tu mascota servido.', 2),
  p('hogar', 'basura', 'Sacar la basura', 'La bolsa de basura en el bote de afuera.', 2),
  p('hogar', 'pasos', 'Acomodar mis zapatos', 'Tus zapatos en pares en su lugar.', 1),

  // ---------- Deporte ----------
  p('deporte', 'futbol', 'Practicar fútbol 20 minutos', 'Tú con el balón, practicando.', 3),
  p('deporte', 'bici', 'Andar en bicicleta', 'Tú en la bici con tu casco puesto.', 3),
  p('deporte', 'cuerda', 'Saltar la cuerda', 'Tú con la cuerda de saltar.', 2),
  p('deporte', 'estirar', 'Hacer estiramientos', 'Tú haciendo un estiramiento.', 2),
  p('deporte', 'pelota', 'Jugar básquetbol', 'Tú con el balón en la cancha.', 3),
  p('deporte', 'ejercicio', 'Hacer 10 sentadillas', 'Tú a la mitad de una sentadilla.', 2),
  p('deporte', 'pasos', 'Salir a caminar con mi familia', 'Tú en el parque o en la calle caminando.', 2),
  p('deporte', 'alberca', 'Ir a mi clase de natación', 'Tu mochila de natación con gorra y goggles.', 3),
  p('deporte', 'flor', 'Hacer yoga para niños', 'Tú haciendo una postura sobre el tapete.', 2),
  p('deporte', 'trofeo', 'Ir a mi entrenamiento', 'Tú con el uniforme en la cancha o el gimnasio.', 3),

  // ---------- Creatividad ----------
  p('creatividad', 'pintura', 'Pintar un dibujo', 'Tu dibujo terminado sobre la mesa.', 2),
  p('creatividad', 'musica', 'Tocar un instrumento 15 minutos', 'Tus manos sobre tu instrumento.', 3),
  p('creatividad', 'bloques', 'Armar algo con bloques', 'Tu construcción terminada.', 2),
  p('creatividad', 'tijeras', 'Hacer una manualidad de papel', 'Tu manualidad terminada.', 2),
  p('creatividad', 'figuras', 'Modelar con plastilina', 'Tu figura de plastilina.', 2),
  p('creatividad', 'pincel', 'Colorear un dibujo completo', 'El dibujo coloreado sin espacios en blanco.', 1),
  p('creatividad', 'pajaro', 'Hacer una figura de origami', 'Tu figura de papel doblado.', 2),
  p('creatividad', 'libro', 'Inventar y dibujar un cuento', 'Las hojas de tu cuento con dibujos.', 3),
  p('creatividad', 'gema', 'Decorar una piedra o una caja', 'Tu piedra o caja decorada.', 2),
  p('creatividad', 'rompecabezas', 'Armar un rompecabezas', 'El rompecabezas completo.', 2),

  // ---------- Ciencia ----------
  p('ciencia', 'planta', 'Plantar una semilla', 'Tu vaso con tierra y la semilla plantada.', 2),
  p('ciencia', 'lupa', 'Observar insectos con lupa', 'La lupa junto al insecto o la planta que observaste.', 2),
  p('ciencia', 'ciencia', 'Experimento: flota o se hunde', 'Un recipiente con agua y los objetos que probaste.', 3),
  p('ciencia', 'regla', 'Medir 3 objetos con la regla', 'Tu hoja con las medidas anotadas junto a la regla.', 2),
  p('ciencia', 'clima', 'Registrar el clima del día', 'Tu hoja con el dibujo del clima de hoy.', 1),
  p('ciencia', 'ciencia', 'Hacer un volcán de bicarbonato', 'Tu volcán con la espuma saliendo.', 3),
  p('ciencia', 'hoja', 'Clasificar hojas de árboles', 'Las hojas acomodadas en grupos por forma.', 2),
  p('ciencia', 'luna', 'Dibujar la luna de hoy', 'Tu dibujo de cómo se ve la luna hoy.', 2),
  p('ciencia', 'iman', 'Experimentar con imanes', 'El imán con los objetos que sí atrajo.', 2),
  p('ciencia', 'gotas', 'Mezclar colores con pintura', 'Tu paleta con los colores nuevos que hiciste.', 2),

  // ---------- Bienestar ----------
  p('bienestar', 'sonrisa', 'Cepillarme los dientes', 'Tu cepillo con pasta frente al espejo.', 1),
  p('bienestar', 'gotas', 'Lavarme las manos antes de comer', 'Tus manos con jabón en el lavabo.', 1),
  p('bienestar', 'agua', 'Tomar un vaso de agua', 'Tu vaso de agua vacío.', 1),
  p('bienestar', 'fruta', 'Comer una fruta', 'Tu plato con la fruta.', 2),
  p('bienestar', 'zanahoria', 'Comer todas mis verduras', 'Tu plato sin verduras al terminar.', 2),
  p('bienestar', 'desayuno', 'Desayunar completo', 'Tu plato del desayuno terminado.', 2),
  p('bienestar', 'luna', 'Ponerme la pijama a tiempo', 'Tu ropa del día doblada y la pijama puesta.', 1),
  p('bienestar', 'ropa', 'Preparar mi ropa para mañana', 'La ropa de mañana lista sobre la silla.', 1),
  p('bienestar', 'brillo', 'Peinarme', 'Tú peinado frente al espejo.', 1),
  p('bienestar', 'cama', 'Dejar la tableta cargando antes de dormir', 'La tableta conectada en su lugar de carga.', 2),
]
