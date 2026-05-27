# ExportModal

> Modal form for selecting and confirming the type of data to export.

## Props

| Prop name | Description                            | Type    | Values | Default |
| --------- | -------------------------------------- | ------- | ------ | ------- |
| isOpen    | Controls whether the modal is visible. | boolean | -      |         |

## Events

| Event name | Properties                                                 | Description                                      |
| ---------- | ---------------------------------------------------------- | ------------------------------------------------ |
| close      |                                                            | Emitted when the modal is closed without saving. |
| save       | **payload** `{ type: string }` - The selected export type. | Emitted when the export type is confirmed.       |

---
