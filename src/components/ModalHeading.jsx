// Judul dialog dengan ikon dan keterangan singkat.
export default function ModalHeading({ icon, title, description }) {
  return (
    <div className="modal-heading">
      {icon && <span className="modal-heading-icon">{icon}</span>}
      <div>
        {title}
        {description && <small>{description}</small>}
      </div>
    </div>
  )
}
