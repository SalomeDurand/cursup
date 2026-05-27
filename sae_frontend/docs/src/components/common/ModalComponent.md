# ModalComponent

> Generic modal component with backdrop, keyboard (Escape) support,
> body scroll lock, and configurable size. Rendered via Teleport to the document body.

## Props

| Prop name       | Description                                                                             | Type      | Values | Default |
| --------------- | --------------------------------------------------------------------------------------- | --------- | ------ | ------- |
| isOpen          | Controls whether the modal is visible.                                                  | boolean   | -      |         |
| size            | Maximum width of the modal panel.<br/>`@values` sm, md, lg, xl, xxxxl<br/>`@default` md | ModalSize | -      | 'md'    |
| closeOnBackdrop | Whether clicking the backdrop closes the modal.<br/>`@default` true                     | boolean   | -      | true    |

## Events

| Event name | Properties | Description                                                                     |
| ---------- | ---------- | ------------------------------------------------------------------------------- |
| close      |            | Emitted when the modal is closed (backdrop click, Escape key, or close button). |

## Slots

| Name    | Description                                                | Bindings |
| ------- | ---------------------------------------------------------- | -------- |
| header  | Modal header content, displayed alongside the close button |          |
| default | Main body content of the modal                             |          |
| footer  | Optional footer content, centered with a top border        |          |

---
