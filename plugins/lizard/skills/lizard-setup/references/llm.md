# LLM providers

AI querying, prompt charts and the AI setup tools (connection doctor, dashboard generation, index doctor) turn on with one URL. Without it, AI is off and everything else works.

```text
LIZARD_LLM_URL=https://:<api-key>@<host>/<path>?model=<model>&provider=<provider>&api=<api>
```

| Part       | Meaning                                                                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------------------------------- |
| `api-key`  | Password slot. Optional for endpoints without auth. Percent-encode `@ : / ? # %`.                                          |
| `path`     | The endpoint's base path, used exactly as written                                                                          |
| `model`    | Required. Model id or gateway alias, passed through as-is                                                                  |
| `provider` | `anthropic`, `openai`, `google` or `deepseek`: the API the endpoint speaks. Detected on official hosts, required elsewhere |
| `api`      | OpenAI only: `responses` (default) or `chat`                                                                               |

Lizard refuses to start on an invalid URL.

## Official providers

```text
https://:<key>@api.anthropic.com/v1?model=claude-sonnet-5
https://:<key>@api.openai.com/v1?model=gpt-5
https://:<key>@generativelanguage.googleapis.com/v1beta?model=gemini-2.5-flash
https://:<key>@api.deepseek.com?model=deepseek-chat
```

## Gateways and self-hosted models

OpenAI-compatible gateways use `provider=openai`, usually with `api=chat`.

```text
https://:<key>@openrouter.ai/api/v1?provider=openai&api=chat&model=google/gemini-2.5-pro
http://localhost:11434/v1?provider=openai&api=chat&model=llama3.1:8b
https://:<key>@ai.corp.net/v1?provider=openai&api=chat&model=anthropic/claude-sonnet-5
https://:<key>@claude-proxy.internal/v1?provider=anthropic&model=claude-sonnet-5
```

If AI queries fail with "Invalid JSON response" through a gateway, it is mis-serializing tool-only turns on the Responses API; switch to `api=chat`.

## What the model sees

Never the whole schema or row data during planning: a name-only skeleton of connections, schemas and tables, plus tools it calls (`search_schema`, `describe_table`, `get_relations`, `submit_plan`). The final SQL is validated by the guard and run on the read-only credentials. Choose a model that handles tool use well.

## Debugging

`LIZARD_LOG_AI_CALLS=true` with `LIZARD_LOG_LEVEL=debug` logs every LLM call's full input and output. Off by default because it includes schema details.
