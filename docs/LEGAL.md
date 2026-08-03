# Legal posture

> Maintained by Nadia (Legal). **This is an internal risk document, not legal
> advice.** Before public launch, monetization, or any licensing deal, the open
> items below go to a licensed attorney in the operating jurisdiction.

## The one-line posture

We run a **neutral hosting + webcasting service**: users upload content they
warrant they have rights to, we respond to takedown notices promptly, and we
**never editorially promote content we haven't verified**. Nothing here makes a
lawsuit impossible; everything here is aimed at making a claim die at the
safe-harbor stage and at removing any appearance of intent to profit from
infringement.

## The two-layer risk model

| Layer | What we do | The exposure | The protection |
|---|---|---|---|
| **Hosting** | Store user-uploaded audio | Users mostly upload music they don't own (reproduction right) | Hosting safe harbor — conditional on the checklist below |
| **Public performance** | Stream stations to the public | Webcasting implicates performance rights in both the *composition* and the *recording* | Licenses (statutory/blanket, jurisdiction-dependent) — deferred until public launch; Diego scopes cost, real counsel papers it |

Safe harbor protects the hosting layer only. The performance layer has no safe
harbor — its mitigation today is **not promoting streams publicly** (see the
Popular decision below) and keeping stations reachable by direct link.

## Decision log

### Popular page stays dark (2026-08-03)
The `/streams/` Popular directory is implemented but **deliberately gated**.
A page where *we* rank and promote streams of unverified music converts us from
neutral host to curator — it feeds the "red-flag knowledge" and
"financial benefit from infringement we control" arguments that void hosting
safe harbor, and it is public performance we have no license for.

**This is not a bug.** (Yulia: it is a deliberate divergence from legacy
parity — do not "fix" it.) Unlock conditions: checklist items 1–3 below are
done, and the page draws **only** from streams composed entirely of
`can_be_shared` tracks.

### `can_be_shared` is a self-assertion, and must be enforced
The flag (per-track checkbox, `/api/v2/track/edit`) is the uploader's claim
that the track may be shared publicly. On its own it shifts no liability — but
an *enforced* flag is evidence of a good-faith system. **Rule: anything the
service publicly lists, ranks, or promotes draws only from `can_be_shared`
content. Unflagged content is reachable by direct link only.** (Not yet
enforced in code — checklist item 3.)

## Safe-harbor checklist

| # | Item | Status |
|---|---|---|
| 1 | ToS with uploader rights-warranty + indemnity + repeat-infringer policy | **Draft** — [TERMS_OF_SERVICE.md](TERMS_OF_SERVICE.md), needs counsel review |
| 2 | Notice-and-takedown flow (+ designated DMCA agent if serving US users) | **Draft** — [COPYRIGHT_POLICY.md](COPYRIGHT_POLICY.md); agent registration pending jurisdiction decision |
| 3 | Enforce `can_be_shared` for all public listing/promotion | Not built |
| 4 | Popular page launch, gated on 1–3 | Blocked by 1–3 |
| 5 | Jurisdiction decision: operating entity, target markets | **Working default (2026-08-03):** individual operator, no entity, jurisdiction = operator's country of residence; no market deliberately targeted. Good enough while the service is un-promoted. **Revisit — with counsel, and consider forming an entity as a liability shield — before public promotion or monetization** |
| 6 | Performance licenses + counsel review before public/monetized launch | Deferred (Diego + outside counsel) |

## Standing rules

- No ads or paid placement on stream pages until the performance-license
  question is resolved (the "direct financial benefit" prong).
- Takedown notices are honored promptly and logged; repeat infringers are
  terminated per the policy. The log *is* the safe-harbor evidence.
- Ownership of the original radioterio/myownradio codebase, trademark, and
  assets: Roman is the owner-operator; keep any transfer/licensing of the
  legacy assets to the new entity **in writing** once item 5 fixes the entity.
