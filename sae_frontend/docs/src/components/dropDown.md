# dropDown

> Custom dropdown select component supporting v-model binding
> and exposing an internal API for parent control.

## Props

| Prop name   | Description                                                                        | Type                                  | Values | Default        |
| ----------- | ---------------------------------------------------------------------------------- | ------------------------------------- | ------ | -------------- |
| options     | List of selectable options.                                                        | Array as () =&gt; { label: string }[] | -      | () =&gt; []    |
| placeholder | Placeholder text displayed when no option is selected.<br/>`@default` Sélectionner | string                                | -      | 'Sélectionner' |
| modelValue  | Currently selected value, used for v-model binding.                                | string                                | -      | null           |

## Events

| Event name        | Properties                                                   | Description                                                        |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ |
| update:modelValue | **value** `string` - The label of the selected option.       | Emitted when the selected value changes, used for v-model binding. |
| select            | **option** `{ label: string }` - The selected option object. | Emitted when the user selects an option.                           |

## Expose

### isOpen

>

### selectedOption

>

### toggleDropdown

>

### selectOption

>

---
