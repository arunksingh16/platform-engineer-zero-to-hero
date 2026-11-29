/* Course data for the GitOps sub-course. Consumed by ../../course.js.
   A child folder of the Kubernetes course: its own progress key, and "up" goes to
   the parent course rather than the site index. */
const COURSE = {
  key: "kubernetes-gitops",
  title: "GitOps for Kubernetes",
  up: { href: "../index.html", label: "↖ Kubernetes" },
  lessons: [
    { n: 1, file: "01-what-gitops-is.html", title: "What GitOps is, and the loop that makes it work", blurb: "The four principles, pull versus push, and what Git should not hold." },
    { n: 2, file: "02-repository-design.html", title: "Designing the config repository", blurb: "App repo versus config repo, Kustomize and Helm layouts, folders not branches." },
    { n: 3, file: "03-argo-cd.html", title: "Argo CD in depth", blurb: "Applications, projects, sync waves and hooks, health, diffing and drift." },
    { n: 4, file: "04-flux.html", title: "Flux, and choosing between Flux and Argo CD", blurb: "The toolkit controllers, Helm releases, OCI sources and a side-by-side decision." },
    { n: 5, file: "05-fleets-and-applicationsets.html", title: "App of apps, ApplicationSets and many clusters", blurb: "Generators, hub and spoke versus agent per cluster, tenancy and deletion safety." },
    { n: 6, file: "06-promotion.html", title: "Promoting a change across environments", blurb: "Promote a digest, not a rebuild. Pull requests, image automation and Kargo." },
    { n: 7, file: "07-progressive-delivery.html", title: "Progressive delivery with Argo Rollouts and Flagger", blurb: "Canaries and blue-green that abort on metrics, and where GitOps hands over." },
    { n: 8, file: "08-secrets-policy-and-operations.html", title: "Secrets, policy, drift and running GitOps in production", blurb: "Sealed Secrets, SOPS, External Secrets, admission policy, break-glass and recovery." },
  ],
};
