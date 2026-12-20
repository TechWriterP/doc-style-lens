Configure Project Settings.
===========================

In order to check the multi-cloud deployment, open [the web site][guide].

> [!NOTE]
> Choose **West** from the **Region** list.

<Note
  title="AWS EC2"
>
Select **Save**.
</Note>

- [ ] Review the on-premise server.
- [ ] Check the real time monitoring dashboard.

Use this table to determine the next action:

| Status | Action |
| --- | --- |
| Ready | Click on **Start**. |
| Pending | Check `AWS EC2` and retry. |

```mermaid
graph TD
  A["AWS EC2"] --> B["SAAS"]
```

[guide]: https://example.org/SAAS
