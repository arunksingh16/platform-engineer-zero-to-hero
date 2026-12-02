# Platform Engineering: Zero to Hero

A practical, self-guided learning path for platform engineering. Fifteen published tracks cover ByteSize: How LLMs work, Networking fundamentals, Link and host networking, Kubernetes fundamentals, Kubernetes production engineering, CNI networking, Ingress/gateways/service mesh, GitOps, Karpenter, OpenShift, AKS, Observability, Code analysis, AI infrastructure and inference engineering. Other topics below remain roadmap items rather than published lessons.
Access github pages - https://arunksingh16.github.io/platform-engineer-zero-to-hero

## Courses

| Area | Status | Topics |
| --- | --- | --- |
| [ByteSize: How LLMs work](ByteSize/index.html) | Module 1 available | 3 visual lessons on the maths that lets a model learn: slopes and gradients, gradient descent on a live loss landscape, backpropagation step by step; modules on tokens, embeddings, attention, the transformer, training and inference are planned |
| [Networking fundamentals](Networking/index.html) | Available | 12 lessons: packet paths, CIDR/routing, DNS, TCP/UDP/TLS, L4/L7 balancing, AWS/Azure service decisions, self-managed VM proxies, private connectivity, edge delivery, capacity and troubleshooting |
| [Link and host networking](Networking/link-and-host/index.html) | Available | 6 visual starter lessons inside Networking: NICs and MACs, broadcast/multicast and ARP, why clouds drop broadcast (and adding a second NIC), VLANs and 802.1Q, Netplan, KVM bridges, host firewall, load balancing and a command cheat sheet |
| Observability | Available | Metrics, time series, logs, traces, OpenTelemetry, SLIs, SLOs, and burn-rate alerting |
| Code analysis | Available | Pure functions and IO, abstract syntax trees, call graphs, runtime detection, and measuring a detector honestly |
| Kubernetes | Available | Control loops, Pods and controllers, scheduling, requests and limits, HPA, KEDA, Karpenter, and operators |
| [Kubernetes: production engineering](Kubernetes/production/index.html) | Available | 12 advanced modules: fleet architecture, etcd, IAM, policy, security, storage recovery, networking, nodes, capacity, upgrades, incidents and operators; executable labs and recovery evidence |
| Kubernetes: Pod networking and the CNI | Available | The network model, the packet path and MTU, NetworkPolicy enforcement, Flannel/Calico/Cilium/cloud CNIs, and eBPF |
| [Kubernetes: Ingress, gateways and service mesh](Kubernetes/traffic/index.html) | Available | Ingress controllers, Gateway API, Kong/API gateways, Istio and service mesh decisions |
| [Kubernetes: GitOps](Kubernetes/gitops/index.html) | Available | 8 lessons: OpenGitOps principles and the pull model, config repository design, Argo CD, Flux, ApplicationSets and multi-cluster fleets, promotion, progressive delivery with Argo Rollouts/Flagger, secrets, policy, drift and recovery |
| [Kubernetes: Karpenter in production](Kubernetes/karpenter/index.html) | Available | 9 lessons, following one small service (`hello-api`) from simple to deep: the provisioning loop and batching, NodePools and NodeClasses, instance selection and spot, consolidation policies, drift/expiry/interruption and disruption budgets, day-two operations, fifteen production pitfalls, platform design including EKS Auto Mode and AKS node auto-provisioning, and a quick reference with a lab sequence, troubleshooting checklist and glossary |
| Kubernetes platforms: OpenShift for senior SREs | Available | Operator-managed architecture, installation, MachineConfig and updates, OLM, OAuth and SCCs, OVN-Kubernetes, routers, storage, multi-tenancy, etcd and operations, fleet management |
| Kubernetes platforms: AKS production operations | Available | Ownership, node pools, Entra/workload identity, Azure CNI and IP budgeting, ingress/egress/DNS, autoscaling, upgrades, CSI storage, recovery and incident response |
| Kubernetes platforms: EKS | Planned | AWS specifics layered on the vendor-neutral course; lessons are not published yet |
| [AI platform engineering](AIPlatformEngineering/index.html) | Available | 10-lesson AI infrastructure course |
| [Inference engineering](AIPlatformEngineering/inference/index.html) | Available | 4 lessons: roofline and arithmetic intensity, paged KV blocks and the scheduler, measurement, and the SGLang versus vLLM decision; plus a curated ten-week roadmap of primary sources |
| Infrastructure foundations | Partially available | Networking is published above; Linux, Git, and containers remain planned |
| Platform systems | Planned | Cloud fundamentals, infrastructure as code, and CI/CD |
| Reliability and operations | Planned | Site reliability engineering, incident response, and production operations |

The intended progression is from foundational concepts to operating production systems and, eventually, advanced topics. A topic is not considered complete just because it appears on this roadmap.

## Run locally

From the repository root, start a local static file server:

```sh
uv run --no-project python -m http.server 8000
```

Then open <http://localhost:8000>. The site has no build step or runtime dependencies.

## Publish with GitHub Pages

1. Push the repository to GitHub. Set its visibility to **Public** if you want anyone to access it; private-repository Pages availability depends on your GitHub plan and organization settings.
2. Open **Settings → Pages** for the repository.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Wait for the deployment. The site URL is `https://<owner>.github.io/<repository>/`.

## Search

`search.html` is a dependency-free, client-side search over every lesson. It reads `search-index.json`, which is generated from the HTML and committed, because GitHub Pages serves this site as static files. After adding or editing lessons, rebuild the index and commit it with the change:

```sh
python3 tools/build_search_index.py          # rewrite search-index.json
python3 tools/build_search_index.py --check  # exit 1 if it is out of date
```

The root `index.html` is the catalog page. Each course lives in its own directory; internal lesson links are relative to that directory and should stay there.

## Repository structure

```text
index.html                 Course catalog
search.html, search.js     Client-side search page
search-index.json          Generated search index (tools/build_search_index.py)
style.css                  Site-wide theme, shared by every course
course.js                  Shared engine: lesson nav, progress, quiz, search link
Networking/                Network foundations with AWS, Azure and VM mappings
  link-and-host/           Starter sub-course: NICs, broadcast, ARP, VLANs, Netplan, KVM hosts
  index.html
  lessons.js
  01-...html to 12-...html Lessons, exercises, quizzes and primary references
Observability/             Course
  index.html               Course introduction and lesson list
  lessons.js               This course's lesson list and storage key
  01-...html to 09-...html Interactive lessons
CodeAnalysis/              Course
  index.html
  lessons.js
  01-...html to 05-...html Interactive lessons
  solution/                Runnable Python for the final lesson
Kubernetes/                Course
  index.html
  lessons.js
  01-...html to 09-...html Interactive lessons, ending in a references page
  cni/                     Child course: Pod networking and the CNI (5 lessons)
  traffic/                 Child course: Ingress, gateways and service mesh (5 lessons)
  gitops/                  Child course: GitOps with Argo CD and Flux (8 lessons)
  karpenter/               Child course: Karpenter in production (9 lessons)
    diagrams/              Archify diagrams (HTML + .delivery.json receipts)
  production/              Advanced operations handbook (12 modules, labs, runbooks)
  openshift/               Platform track: OpenShift for senior SREs (15 lessons)
  aks/                     Platform track: AKS production operations (9 lessons)
  eks/                     Planned platform track (directory not yet created)
ByteSize/                  How LLMs work: short visual lessons with interactive labs
  bytesize.css, bytesize.js  Lab styles and dependency-free interactive labs
AIPlatformEngineering/     Collection index for the two AI courses
  01-sglang-vs-vllm.html  Redirect stub; the lesson moved to inference/04-...
  infrastructure/         10 lessons: AI infrastructure design, sizing and operations
    diagrams/             Editable SVG cluster and inference-fleet diagrams
  inference/              4 lessons: roofline, scheduler, measurement, engine choice
    roadmap.html          Curated 10-week path of primary sources (CC BY 4.0)
    diagrams/             Self-contained interactive waterfall and lifecycle pages
```

Courses nest. A child course is just a course one level deeper: it gets its own
`lessons.js` with its own `key`, and reaches the shared assets with `../../`.
Nothing in `course.js` assumes a depth. A child also sets `up` so the header's
back-link points at its parent course rather than the site index:

```js
const COURSE = { key: "kubernetes-cni", up: { href: "../index.html", label: "↖ Kubernetes" }, … };
```

`style.css` and `course.js` live at the repository root so a change applies to
every course at once. Each course folder supplies only its own data, in
`lessons.js`:

```js
const COURSE = { key: "observability", title: "…", lessons: [ … ] };
```

`key` namespaces that course's progress in `localStorage`, so courses do not
overwrite each other. Lesson pages load the two scripts in order:

```html
<link rel="stylesheet" href="../style.css">
<script src="lessons.js"></script>
<script src="../course.js"></script>
```

## Site design and navigation

The catalog separates vendor-neutral fundamentals from **Kubernetes platforms**:
OpenShift and AKS are published peers, while EKS is explicitly marked planned.
OpenShift keeps its existing `Kubernetes/openshift/` URLs and progress key; this
is a navigation regrouping, not a breaking directory migration.

The shared navy/teal handbook theme uses system fonts, responsive cards and the
operating system's light/dark preference. Lesson pages include a collapsible
course outline (a sidebar on wide screens), a skip link and previous/next
navigation. Course indexes show completed lessons and link to the first
unfinished lesson. The header bar measures quiz completion, not the current
lesson number. Quizzes keep the existing 70% pass threshold and per-course
browser storage; a visible notice explains unavailable or invalid storage.

No build step, external fonts, analytics or JavaScript framework is required.
All site links and assets are relative so GitHub Pages project subpaths work.

## Accuracy and learning standards

- Prefer primary documentation and explain when an example simplifies real system behavior.
- Distinguish rules of thumb from guarantees; resource use depends on configuration, workload, retention, and implementation.
- Avoid putting secrets or raw personal data into telemetry. Use identifiers only when justified, approved, and protected by suitable access and retention controls.
- Keep examples reproducible, check calculations, and revise links when upstream documentation changes.
- Explain technology choices through scenarios: the problem before the tool, the missing capability, how the tool addresses it, its costs and limits, simpler alternatives, when not to use it, and measurable evidence that it helped. See ["Why do we need Istio?"](Kubernetes/traffic/05-istio-and-service-mesh.html#why-istio) for a worked example.

The [Networking fundamentals track](Networking/index.html) starts before Kubernetes
and maps design requirements to AWS, Azure and self-managed Linux VMs. Its fictional
streaming-platform scenarios are not claims about Spotify's internal architecture.
Each lesson includes a visual step-through walkthrough, an exercise, quiz and primary references.
Packet-envelope, TLS-leg and edge-path SVGs accompany interactive subnet, DNS-cache
and tunnel-MTU models. Controls work with a keyboard; reduced-motion users can
step manually, and explanations remain readable without JavaScript. The
[capstone](Networking/12-design-review.html) brings the designs together.
Service mappings describe roles, not exact feature parity. Check current SKU,
region, protocol support, failure behavior and pricing before deployment.

Primary references for Observability:

- [Prometheus data model](https://prometheus.io/docs/concepts/data_model/)
- [Prometheus metric types](https://prometheus.io/docs/concepts/metric_types/)
- [Prometheus histograms](https://prometheus.io/docs/practices/histograms/)
- [Prometheus storage](https://prometheus.io/docs/prometheus/latest/storage/)
- [OpenTelemetry concepts](https://opentelemetry.io/docs/concepts/)
- [OpenTelemetry Collector](https://opentelemetry.io/docs/collector/)
- [W3C Trace Context](https://www.w3.org/TR/trace-context/)
- [Google SRE Workbook: Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/)

Primary references for Code analysis:

- [Python `ast` module](https://docs.python.org/3/library/ast.html)
- [Python audit events table](https://docs.python.org/3/library/audit_events.html)
- [PEP 578: Python runtime audit hooks](https://peps.python.org/pep-0578/)
- [Python asyncio: running blocking code](https://docs.python.org/3/library/asyncio-dev.html#running-blocking-code)
- [Bazel: hermeticity](https://bazel.build/basics/hermeticity)
- [scikit-learn: model evaluation](https://scikit-learn.org/stable/modules/model_evaluation.html)

Primary references for Kubernetes are listed claim by claim on the course's own
[references page](Kubernetes/09-references.html). The principal ones:

- [Kubernetes documentation](https://kubernetes.io/docs/)
- [Kubernetes API reference](https://kubernetes.io/docs/reference/kubernetes-api/) — field-level defaults
- [KEDA documentation](https://keda.sh/docs/latest/)
- [Karpenter documentation](https://karpenter.sh/docs/)

AKS sources are linked in every lesson, starting with the
[AKS baseline architecture](https://learn.microsoft.com/en-us/azure/architecture/reference-architectures/containers/aks/baseline-aks).
The [AKS course](Kubernetes/aks/index.html) uses Standard as its baseline and
flags Automatic-specific differences. Its IP calculator is a bounded planning
model, not a subnet recommendation; inspection examples do not create Azure
resources.

Primary references for Inference engineering, with every figure in the lessons
either hand-derived from these or explicitly labelled as invented:

- [Making Deep Learning Go Brrrr From First Principles](https://horace.io/brrr_intro.html) — compute, bandwidth and overhead regimes
- [Transformer Inference Arithmetic](https://kipp.ly/transformer-inference-arithmetic/) — the same derivations with more terms kept
- [PagedAttention / vLLM, SOSP 2023](https://arxiv.org/abs/2309.06180) — the 60–80% fragmentation measurement and the block table
- [Orca, OSDI 2022](https://www.usenix.org/conference/osdi22/presentation/yu) — iteration-level scheduling
- [Sarathi-Serve, OSDI 2024](https://arxiv.org/abs/2403.02310) — chunked prefill and the TTFT/ITL trade
- [SGLang, NeurIPS 2024](https://arxiv.org/abs/2312.07104) — RadixAttention and cache-aware scheduling
- [vLLM metrics design](https://docs.vllm.ai/en/latest/design/v1/metrics/) and [NVIDIA benchmarking fundamentals](https://developer.nvidia.com/blog/llm-inference-benchmarking-fundamental-concepts/) — the metric definitions used in lesson 3

The [curated roadmap](AIPlatformEngineering/inference/roadmap.html) is adapted
from [Time to First Token](https://github.com/patchy631/time-to-first-token) and
used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); the week
structure and source selection are that project's, the mapping onto these
lessons is ours. Performance claims quoted from papers and vendor blogs are
those sources' own and are not independently reproduced here. GPU specifications
are dense BF16 datasheet figures reviewed in November 2026.

## License

No license has been selected yet. Until a license is added, standard copyright applies; public visibility alone does not grant permission to reuse or redistribute the content. Choose and add a license before inviting reuse or contributions.
