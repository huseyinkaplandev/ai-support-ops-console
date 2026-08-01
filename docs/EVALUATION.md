# Evaluation design

The bundled suite contains four synthetic support scenarios: duplicate billing, role permissions, regional export delay, and workspace settings.

Each fixture records:

- an answer with explicit source markers;
- the exact source excerpts;
- structured action proposals;
- action risk and approval requirements;
- deterministic groundedness, confidence, and retrieval timing values.

The dashboard labels all measurements as synthetic. Unit tests assert schema validity, citation presence, deterministic chunk reconstruction, and the approval invariant. End-to-end tests cover successful streaming, source rendering, high-risk approval, contained transport failure, retry recovery, responsive navigation, and automated accessibility checks.

These metrics do not represent production traffic or model quality. They demonstrate an evaluation contract that a live system can populate with observed traces.
