# GitOps for Kubernetes

A child course of the Kubernetes course: eight lessons from the reconcile loop to
running GitOps for a fleet. Lessons 1 to 4 cover one cluster (principles,
repository design, Argo CD, Flux); lessons 5 to 8 are the advanced material
(ApplicationSets and multi-cluster, promotion, progressive delivery, secrets,
policy, drift and recovery).

Progress is stored under the `kubernetes-gitops` key. Each lesson ends with its
primary sources. Examples target Argo CD 3.x, Flux 2.x and Argo Rollouts 1.x
APIs; check the linked documentation before copying a manifest.

## Diagrams

The six files in `diagrams/` were produced with the `archify` skill (3.3.0) and
are embedded as iframes. Each has a `.delivery.json` receipt. Candidate sources
live in the git-ignored `.archify/` directory at the repository root, so
regenerating a diagram requires re-authoring its candidate JSON.

| Diagram | Type | Lesson |
| --- | --- | --- |
| `gitops-loop.html` | architecture | 1: push versus pull |
| `argocd-sync.html` | lifecycle | 3: sync status and health |
| `fleet-applicationset.html` | architecture | 5: hub and spoke with an ApplicationSet |
| `promotion.html` | workflow | 6: dev to staging to prod by pull request |
| `canary-rollout.html` | lifecycle | 7: Argo Rollouts canary with analysis |
| `secrets-flow.html` | dataflow | 8: External Secrets and SOPS paths |

## Adding a lesson

1. Copy an existing lesson file and change the content and the JSON in `#quiz-data`.
2. Add an entry to the `lessons` array in `lessons.js`.
3. Set `data-lesson` on the `<body>` to the lesson number.
