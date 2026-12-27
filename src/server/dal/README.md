# Data access layer

Every database query lives here, and nowhere else (lint enforces it). Each file
starts with `import 'server-only'`, checks the session with `requireUser()`,
filters by the owner, and returns a plain object with only the fields the UI
needs. The first real feature adds the first file.
