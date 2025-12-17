# PR Review Checklist: Markdown Notes Application

**Purpose**: Full-spectrum requirements quality validation for PR review
**Created**: 2025-12-17
**Reviewed**: 2025-12-17
**Feature**: [spec.md](../spec.md)
**Audience**: Reviewer (PR review gate)
**Depth**: Standard

---

## Requirement Completeness

- [x] CHK001 - Are OAuth error handling requirements defined for provider unavailability beyond the edge case description? [Gap, Edge Cases §5]
  - *Finding*: ✓ Updated Edge Case §5 with specific error message: "[Provider Name] auth provider is not available. Try again later."
- [x] CHK002 - Is session duration/timeout explicitly specified (not just expiration handling)? [Gap]
  - *Finding*: ✓ FR-004 updated: session TTL is 1 week. Plan updated with JWT TTL configuration.
- [x] CHK003 - Are account recovery/password reset requirements defined? [Gap]
  - *Finding*: ✓ NFR-001 added: "Password recovery is not available in MVP". Listed in MVP Scope Exclusions.
- [x] CHK004 - Are pagination requirements specified for the notes list view? [Gap, FR-009]
  - *Finding*: ✓ Addressed in `contracts/api.yaml` lines 229-243: `limit` (default 50, max 100), `offset`, `sort`, `order` parameters defined.
- [x] CHK005 - Are loading state requirements defined for async operations (note save, login, list fetch)? [Gap]
  - *Finding*: ✓ FR-025 added: "System MUST display a loading indicator (spinning wheel) during async operations".
- [x] CHK006 - Is the markdown syntax reference/help UI specified for users? [Gap]
  - *Finding*: ✓ FR-023 added: toggleable "Syntax Help" reference panel that does not obstruct the editor.

## Requirement Clarity

- [x] CHK007 - Is "minimum 8 characters" the complete password policy, or are complexity rules needed? [Clarity, FR-019]
  - *Finding*: ✓ FR-019 explicitly states "minimum 8 characters" as the sole requirement. API contract confirms `minLength: 8` with no complexity rules. This is intentionally simple.
- [x] CHK008 - Is the 200ms preview latency measured from keystroke to render-complete or first-paint? [Clarity, FR-011, SC-002]
  - *Finding*: ✓ FR-011 and SC-002 updated to specify "keystroke to render-complete".
- [x] CHK009 - Is the 2 MiB limit measured in binary (MiB) or decimal (MB) bytes? [Clarity, FR-012]
  - *Finding*: ✓ FR-012 updated to "2 MiB (2,097,152 bytes)". Clarified in data-model and API contract.
- [x] CHK010 - What constitutes "without degradation" for 100 concurrent users? [Ambiguity, SC-005]
  - *Finding*: ✓ SC-005 updated: "response times remaining under 2x baseline (e.g., ≤400ms for preview operations)".
- [x] CHK011 - Is "clear error message" for size limit specified with actual content/format? [Clarity, Edge Cases §1]
  - *Finding*: ✓ Edge Case §1 and SC-006 updated with exact message: "Text size limit exceeds 2 MiB." API contract updated with example.
- [x] CHK012 - Are "search or filter" operations defined with specific filter criteria? [Ambiguity, User Story 3 §2]
  - *Finding*: ✓ Defined in `contracts/api.yaml` line 209-212: "Filter notes by title (case-insensitive contains)".

## Requirement Consistency

- [x] CHK013 - Do authentication timeout behaviors align between FR-004 (session creation) and Edge Case §2 (session expiry)? [Consistency]
  - *Finding*: ✓ No conflict. FR-004 covers creation, Edge Case §2 covers expiry handling. Consistency maintained (though duration is a completeness gap, not consistency).
- [x] CHK014 - Are note persistence requirements consistent between FR-014 and the draft recovery edge case? [Consistency]
  - *Finding*: ✓ Complementary requirements: FR-014 (server persistence) + Edge Cases §2,§3 (browser storage for unsaved content). No conflict.
- [x] CHK015 - Is the split-pane editor description consistent between User Story 2 and implementation expectations? [Consistency, User Story 2 §1]
  - *Finding*: ✓ User Story 2 §1: "split-pane editor with text input area and preview pane". Plan: separate `Editor.tsx` and `Preview.tsx` components. Consistent.

## Acceptance Criteria Quality

- [x] CHK016 - Can SC-007 (95% recovery success) be objectively measured in testing? [Measurability, SC-007]
  - *Finding*: ✓ SC-007 removed from spec - not easily testable in automated testing.
- [x] CHK017 - Can SC-008 (90% first-note creation without assistance) be measured without user research? [Measurability, SC-008]
  - *Finding*: ✓ SC-008 removed from spec - requires user research, cannot be validated in automated testing.
- [x] CHK018 - Is "under 30 seconds" for authentication measured including OAuth provider round-trip? [Measurability, SC-001]
  - *Finding*: ✓ SC-001 updated: "excluding OAuth provider consent screen time".

## Scenario Coverage

- [x] CHK019 - Are concurrent editing scenarios (same user, multiple tabs/devices) addressed? [Gap, Coverage]
  - *Finding*: ✓ FR-022 added: "last-save-wins semantics for concurrent edits (no conflict resolution in MVP)". Added to edge cases and MVP exclusions.
- [x] CHK020 - Are requirements defined for what happens when a note is deleted while being edited elsewhere? [Gap, Exception Flow]
  - *Finding*: ✓ New edge case added: prompt user to discard unsaved content or create new note.
- [x] CHK021 - Are requirements specified for handling duplicate email registration attempts? [Gap, FR-003]
  - *Finding*: ✓ Addressed in `contracts/api.yaml` line 76: 400 response for "email taken".
- [x] CHK022 - Are requirements defined for social login linking (same email, different providers)? [Gap, FR-001, FR-002]
  - *Finding*: ✓ FR-020 added: "one authentication method per email address (no provider linking)". Added to edge cases and MVP exclusions.

## Edge Case Coverage

- [x] CHK023 - Is fallback behavior specified when browser local storage is unavailable/full for draft recovery? [Gap, Assumption §6]
  - *Finding*: ✓ FR-026 added: notify users when draft recovery is unavailable. Assumption §6 updated. New edge case added.
- [x] CHK024 - Are requirements defined for extremely long note titles? [Gap]
  - *Finding*: ✓ Defined in `data-model.md` line 41: `title: string(255)`. API contract confirms `maxLength: 255`.
- [x] CHK025 - Is behavior specified for malformed/malicious markdown content (XSS prevention)? [Gap, Security]
  - *Finding*: ✓ FR-024 added: "System MUST sanitize rendered markdown to prevent XSS attacks".
- [x] CHK026 - Are requirements defined for partial OAuth authorization (user denies some scopes)? [Gap, FR-001, FR-002]
  - *Finding*: ✓ FR-021 added: deny access if required scopes not granted. FR-001/002 updated with required scopes. Plan updated with scope table. Edge case added.

## Non-Functional Requirements

- [x] CHK027 - Are accessibility requirements (WCAG level, keyboard navigation) specified? [Gap, NFR]
  - *Finding*: ✓ NFR-004 added: "No WCAG accessibility compliance is guaranteed in MVP". Explicitly documented.
- [x] CHK028 - Are mobile/responsive design requirements specified? [Gap, NFR]
  - *Finding*: ✓ NFR-003 added: "Responsive design is preferred, but primary focus is desktop environment".
- [x] CHK029 - Are API rate limiting requirements defined to prevent abuse? [Gap, NFR]
  - *Finding*: ✓ NFR-002 added: "No API rate limiting in MVP". Listed in MVP Scope Exclusions.
- [x] CHK030 - Are data retention/deletion requirements specified (GDPR, account deletion)? [Gap, NFR]
  - *Finding*: ✓ FR-027/028/029 added: User can delete account from profile (requires typing "DELETE"), deletes all notes and credentials.

## Dependencies & Assumptions

- [x] CHK031 - Is the CommonMark specification version explicitly referenced? [Clarity, Assumption §4]
  - *Finding*: ✓ FR-016 and Assumption §4 updated to specify CommonMark 0.31.2. Plan updated.
- [x] CHK032 - Are OAuth scope requirements documented for GitHub and Google? [Gap, Assumption §2]
  - *Finding*: ✓ Plan updated with OAuth scope table (GitHub: user:email, read:user; Google: email, profile). FR-001/002 updated.

---

## Summary

| Category | Passed | Total | Coverage |
|----------|--------|-------|----------|
| Requirement Completeness | 6 | 6 | 100% |
| Requirement Clarity | 6 | 6 | 100% |
| Requirement Consistency | 4 | 4 | 100% |
| Acceptance Criteria Quality | 3 | 3 | 100% |
| Scenario Coverage | 4 | 4 | 100% |
| Edge Case Coverage | 4 | 4 | 100% |
| Non-Functional Requirements | 4 | 4 | 100% |
| Dependencies & Assumptions | 2 | 2 | 100% |
| **Total** | **33** | **33** | **100%** |

## All Gaps Addressed

All checklist items have been addressed through spec.md, plan.md, and contracts/api.yaml updates.

## Notes

- All items reviewed and addressed on 2025-12-17
- Spec updates: 29 functional requirements (FR-001 to FR-029), 4 non-functional requirements (NFR-001 to NFR-004)
- 10 edge cases documented
- 6 success criteria (SC-001 to SC-006), removed SC-007/SC-008 as not automatable
- MVP Scope Exclusions section added for explicit deferrals
- Plan updated with OAuth scopes, session TTL, CommonMark version
- API contract updated with error message examples
