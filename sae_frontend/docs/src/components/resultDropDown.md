# resultDropDown

> Collapsible accordion item displaying a label with either a grade or a project status.
> Expands on click to reveal slotted content.

## Props

| Prop name | Description                                                                                                                                                     | Type   | Values                               | Default                  |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------ | ------------------------ |
| label     | Label displayed in the accordion header.                                                                                                                        | string | -                                    |                          |
| note      | Numeric grade displayed as "X/20". Mutually exclusive with `status`.                                                                                            | number | -                                    |                          |
| status    | Project status displayed in the accordion header. Mutually exclusive with `note`.                                                                               | string | `Validé`, `En cours`, `Non commencé` |                          |
| noteColor | Tailwind text color class manually applied to the grade value.<br/>Overrides the automatic color computed from the grade.<br/>`@default` text-gray-primary-text | string | -                                    | 'text-gray-primary-text' |

## Slots

| Name    | Description | Bindings |
| ------- | ----------- | -------- |
| default |             |          |

---
