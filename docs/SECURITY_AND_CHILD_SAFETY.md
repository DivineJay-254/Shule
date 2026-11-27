# Security, privacy and child-safeguarding release requirements

This starter is not approved for deployment with real children's data.

Before a school pilot:
- Obtain qualified Kenyan data-protection and child-safeguarding review.
- Establish lawful basis, notices, age-appropriate consent/assent and guardian processes as applicable.
- Minimize data collection; define retention, deletion, access and incident response.
- Enforce least-privilege roles server-side; never trust client-supplied role values.
- Review and test every Supabase RLS policy. The starter SQL is a baseline, not a complete authorization model.
- Add rate limits and abuse controls to AI endpoints.
- Ground tutor responses in approved and versioned educational sources; log safety outcomes without collecting unnecessary sensitive data.
- Provide reporting and escalation processes.
- Keep sponsor reporting aggregated and avoid disclosing identifiable learner performance by default.
- Test shared-device sign-out, session expiry, local data protection and account switching.
- Use licensed or original learning materials and maintain source provenance.
- Have science educators validate every lab model and safety note.
