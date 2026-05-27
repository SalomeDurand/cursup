# AnnotationModal

> Modal form for adding an annotation with a type (positive or negative) and a text content.

## Props

| Prop name | Description                            | Type    | Values | Default |
| --------- | -------------------------------------- | ------- | ------ | ------- |
| isOpen    | Controls whether the modal is visible. | boolean | -      |         |

## Events

| Event name | Properties                                                                        | Description                                                 |
| ---------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| close      |                                                                                   | Emitted when the modal is closed without saving.            |
| save       | **annotation** `{ type: string, label: string }` - The annotation object to save. | Emitted when the form is submitted with a valid annotation. |

---
