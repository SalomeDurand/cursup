# LoginForm

> Multi-mode authentication form (login, password change, email change).

## Props

| Prop name | Description                                                                       | Type  | Values | Default |
| --------- | --------------------------------------------------------------------------------- | ----- | ------ | ------- |
| mode      | Defines the form's display mode.<br/>`@values` login, changePassword, changeEmail | union | -      | 'login' |

## Slots

| Name            | Description                                     | Bindings |
| --------------- | ----------------------------------------------- | -------- |
| login           | Content injected before the form                |          |
| change_password | Content injected into the change password block |          |
| gitlab          | Content injected before the GitLab button       |          |

---
