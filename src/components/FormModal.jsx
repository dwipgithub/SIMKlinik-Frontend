import { Form, Modal } from 'antd'
import ErrorAlert from './ErrorAlert'
import ModalHeading from './ModalHeading'

// Pasang komponen ini hanya saat dibuka, supaya isian selalu dimulai dari awal.
// `save` adalah mutation yang menerima isi form. Isinya dikelompokkan dengan FormSection.
// `onValuesChange` menerima isian yang berubah dan form-nya. Prop lain, misalnya `width`, diteruskan ke Modal.
export default function FormModal({ icon, title, description, initialValues, save, onSubmit, onValuesChange, onClose, children, ...modalProps }) {
  const [form] = Form.useForm()
  return (
    <Modal
      open
      title={<ModalHeading icon={icon} title={title} description={description} />}
      okText="Simpan"
      cancelText="Batal"
      confirmLoading={save.isPending}
      onOk={form.submit}
      onCancel={onClose}
      {...modalProps}
    >
      <ErrorAlert error={save.error} />
      <Form form={form} layout="vertical" requiredMark="optional" scrollToFirstError={{ block: 'center' }} initialValues={initialValues} onFinish={onSubmit} onValuesChange={onValuesChange && ((changed) => onValuesChange(changed, form))}>
        {children}
      </Form>
    </Modal>
  )
}
