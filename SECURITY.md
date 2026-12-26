# Security boundary

The Python lab accepts synthetic fixtures from its own source files. It has no service, authentication system or action executor. Use a fresh interpreter and no private data. Do not treat a decision, an eligibility result or a text filter as a security boundary. Never connect a live account to a reproducer.

Report unexpected data access privately to the repository owner through GitHub’s **Security → Report a vulnerability** control if available, or through an established private channel. Include the affected revision, a minimal synthetic test and the observed difference. Exclude tokens, personal paths and screenshots of live systems. Do not use public issues.

The desktop fixture has its own setup. Use a clean local browser and synthetic input. Keep all connections to external services disabled. Never attach private profiles or authorization data.
