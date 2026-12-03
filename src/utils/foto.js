// Reduce una imagen (video o archivo) a un JPEG pequeño para poder guardarla en localStorage.
const LADO_MAXIMO = 640
const CALIDAD = 0.7

function aJPEG(fuente, ancho, alto) {
  const escala = Math.min(1, LADO_MAXIMO / Math.max(ancho, alto))
  const lienzo = document.createElement('canvas')
  lienzo.width = Math.round(ancho * escala)
  lienzo.height = Math.round(alto * escala)
  lienzo.getContext('2d').drawImage(fuente, 0, 0, lienzo.width, lienzo.height)
  return lienzo.toDataURL('image/jpeg', CALIDAD)
}

export const fotoDeVideo = (video) => aJPEG(video, video.videoWidth, video.videoHeight)

export function fotoDeArchivo(archivo) {
  return new Promise((resolver, rechazar) => {
    const url = URL.createObjectURL(archivo)
    const imagen = new Image()
    imagen.onload = () => {
      resolver(aJPEG(imagen, imagen.naturalWidth, imagen.naturalHeight))
      URL.revokeObjectURL(url)
    }
    imagen.onerror = rechazar
    imagen.src = url
  })
}
