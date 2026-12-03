# Kubernetes lesson style: start simple, then dive deep

Every Kubernetes lesson follows the same shape: the reader gets a mental model and
one small, concrete example first, and only then the full depth. The Karpenter
sub-course (`karpenter/`) is the reference implementation of this shape.

## The running example

Pick **one small, concrete example per course** and carry it through every lesson,
so each lesson adds a stage to the same story instead of starting a new one.

- Karpenter uses `hello-api`: a tiny HTTP API on port 8080 (requests `cpu: 500m`,
  `memory: 512Mi`) on a small EKS cluster called `demo` in `eu-west-2`.
- Example account IDs and URLs must look like examples
  (`123456789012.dkr.ecr...`) and be called out as such. Offer a real public
  image the reader can use instead when one exists.
- Command output that we have not captured from a real cluster is labelled
  "illustrative" so nobody mistakes it for a transcript.

## Lesson shape

Use the existing classes in `style.css`; no new CSS is needed.

1. **Header**: `tag`, `h1`, `lead` (the problem in plain words), `goal` box
   ("By the end you can…").
2. `<span class="eyebrow">Part 1 · Start simple</span>`
3. **The mental model** (`h2`): a short numbered flow, and a table of
   "Piece | Question it answers" or a comparison table. Say plainly what the
   tool does *not* do.
4. **Our example: …** (`h2`): the running example, built in stages.
   - `h3` per stage: **Stage A**, **Stage B**, **Stage C**. Each stage is one
     small change: YAML or a command, then the result.
   - After the stage that matters most, a **What happens** numbered list
     walking through the mechanism step by step.
   - One small comparison table where it helps (before/after, narrow/broad,
     option A/option B).
   - Close Part 1 with one sentence on what Part 2 covers.
5. `<span class="eyebrow">Part 2 · Dive deep</span>`
6. **The existing depth**: the mechanism in full, comparison tables, the
   interactive lab (`widget`), Teacher's note and Engineer's note (`callout`).
   Keep verified facts and quotes from official docs; reorder rather than
   delete.
7. **Troubleshooting checklist** (`h2`): 4 to 6 bullets, each
   "**Symptom:** what to check".
8. **Do it by hand** (`hand`): exercise with a hidden answer.
9. **Words from this lesson** (`h2`): a two-column table, Term | Meaning, only
   for terms this lesson introduces.
10. **Where this goes next** (`h2`): one or two sentences.
11. **Official references** (`h2 id="references"`): primary sources only, each
    with a note on what it backs up.
12. **Quiz** (`#quiz-data`): include at least one question about the running
    example.

## The last lesson of a course

End each course with a **quick reference** lesson: the mental model once more,
a table of what happened to the example in each lesson, a hands-on lab sequence
for a throwaway cluster, a symptom → check → lesson troubleshooting table, a
"which lever do I pull?" table, the full glossary, official references and a
one-sentence takeaway.

## Tone

Teacher first, then engineer. Short sentences, plain words, one idea per
paragraph. Junior-friendly without being simplified: everything in Part 2 stays
accurate enough to act on in production.

## After editing

Rebuild the search index: `python3 tools/build_search_index.py`
(`--check` verifies it is current).
