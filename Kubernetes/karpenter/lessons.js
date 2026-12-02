/* Course data for the Karpenter sub-course. Consumed by ../../course.js.
   A child folder of the Kubernetes course: its own progress key, and "up" goes to
   the parent course rather than the site index. */
const COURSE = {
  key: "kubernetes-karpenter",
  title: "Karpenter in production",
  up: { href: "../index.html", label: "↖ Kubernetes" },
  lessons: [
    { n: 1, file: "01-the-provisioning-loop.html", title: "The provisioning loop", blurb: "From a Pending Pod to a Ready node: batching, simulation, NodeClaims and the node lifecycle." },
    { n: 2, file: "02-nodepools-and-nodeclasses.html", title: "NodePools and NodeClasses", blurb: "What the install gives you, when to use what, a first cluster, then the v1 API in depth, plus AKS and EKS Auto Mode." },
    { n: 3, file: "03-instance-selection-and-spot.html", title: "Instance selection, spot and capacity", blurb: "Offerings, bin-packing, price-capacity-optimized, insufficient capacity, fallback and reservations." },
    { n: 4, file: "04-consolidation.html", title: "Consolidation", blurb: "Delete versus replace, the three policies, consolidateAfter, spot-to-spot and what blocks it." },
    { n: 5, file: "05-disruption-and-budgets.html", title: "Drift, expiry, interruption and budgets", blurb: "The disruption and termination controllers, forceful versus graceful, budgets, PDBs and do-not-disrupt." },
    { n: 6, file: "06-day-two-operations.html", title: "Running Karpenter on day two", blurb: "AMI rollouts, cluster upgrades, controller placement, IAM, versions, metrics and GitOps." },
    { n: 7, file: "07-production-pitfalls.html", title: "Production pitfalls and the incident playbook", blurb: "Fifteen failure modes seen in real fleets: symptom, cause, fix." },
    { n: 8, file: "08-platform-design.html", title: "Designing a Karpenter platform", blurb: "A reference NodePool layout, tenancy, managed Karpenter (EKS Auto Mode, AKS NAP), other providers and sources." },
    { n: 9, file: "09-quick-reference.html", title: "Quick reference: labs, checklist and glossary", blurb: "The course on one page: the hello-api story, a lab sequence, a symptom-to-check table, which lever to pull, a glossary and official references." },
  ],
};
