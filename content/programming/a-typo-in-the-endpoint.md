---
created: 2026-12-03
title: A Typo in the Endpoint
tags:
  - debugging
  - python
  - ai
aliases:
  - /a-typo-in-the-endpoint
---

Not long ago, I decided to write a [FastAPI](https://fastapi.tiangolo.com/) project by hand for the first time in a while.

It was a simple setup. I put together a basic structure like this:

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Title",
    description="Description",
    version="0.1.0",
)

# Allow Next.js (localhost:3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/helath")
def health_check():
    return {"status": "ok", "service": "Service"}
```

I started the server in the terminal and opened Chrome to check the `/health` endpoint on `localhost`.

It returned an error.

I spent a while trying to figure out what had gone wrong. Eventually, I noticed that there was a typo in the endpoint path in my code.

I stopped coding by hand right away.

There are many fascinating things people say about AI writing code, but what I appreciated at the time was something smaller: I no longer have to waste time hunting down a missing semicolon, a misplaced comma, or a simple typo in a route.

I still want to understand [[I Like Building Things|what I am building]] and how the pieces fit together. I just do not miss spending fifteen minutes staring at a screen because I misspelled a single word.
