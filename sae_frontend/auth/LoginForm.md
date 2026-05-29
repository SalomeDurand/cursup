# LoginForm

## Props

| Prop name | Description                      | Type                                                            | Values                                   | Default |
| --------- | -------------------------------- | --------------------------------------------------------------- | ---------------------------------------- | ------- |
| mode      | Defines the form's display mode. | String as () =&gt; 'login' \| 'changePassword' \| 'changeEmail' | `login`, `changePassword`, `changeEmail` | 'login' |

## Slots

| Name            | Description                                     | Bindings |
| --------------- | ----------------------------------------------- | -------- |
| login           | Content injected before the form                |          |
| change_password | Content injected into the change password block |          |
| gitlab          | Content injected before the GitLab button       |          |

---
