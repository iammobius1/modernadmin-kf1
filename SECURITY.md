# Security

This project is in early development. It retains KF1's existing WebAdmin authentication and
transport; it does not make the legacy HTTP server safe to expose publicly.

Use a private network, SSH tunnel or VPN. ModernAdmin sends only same-origin requests and loads
no external runtime resources. It does not store administrator credentials in browser storage.
The original handler permissions remain authoritative.

Optional history stores only map names, timestamps and scoreboard counts, bounded to 300
samples and seven days. It does not store chat, commands, identities, form values or passwords.
The form adapter reconstructs allowed inert elements and removes scripts, event attributes,
external targets and media. Confirmations reduce accidental changes; they do not replace
server-side authorization or provide CSRF protection for the legacy backend.

UI-only changes cannot fix all stock WebAdmin limitations, including legacy authentication,
shared console output and missing modern server-side request protections. A reverse proxy can
add controls later if required, but it is not a dependency of this project.

When the GitHub repository is published, enable GitHub private vulnerability reporting before
accepting security reports. Use that channel for exploitable issues. Do not post credentials,
private server addresses or an exploit against someone else's game server in a public issue.
