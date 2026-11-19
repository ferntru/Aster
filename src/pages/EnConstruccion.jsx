export default function EnConstruccion({ Icono, titulo }) {
  return (
    <div className="vacio">
      <div className="vacio__icono">
        <Icono size={56} strokeWidth={1.6} />
      </div>
      <h1>{titulo}</h1>
      <p>Esta pantalla viene en la siguiente entrega.</p>
    </div>
  )
}