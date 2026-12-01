/* Course data for the link and host networking sub-course. Consumed by ../../course.js.
   A child folder of Networking fundamentals: its own progress key, and "up" goes to
   the parent course rather than the site index. */
const COURSE = {
  key: "networking-link-host",
  title: "Link and host networking",
  up: { href: "../index.html", label: "↖ Networking" },
  lessons: [
    { n: 1, file: "01-nic-and-mac.html", title: "The network card and its MAC address", blurb: "What a NIC is, what a MAC address is for, and how a switch learns where everyone sits." },
    { n: 2, file: "02-unicast-broadcast-multicast.html", title: "One, everyone, or a club: unicast, broadcast and multicast", blurb: "Three ways to address a frame, and ARP, the broadcast every network depends on." },
    { n: 3, file: "03-broadcast-in-the-cloud.html", title: "Why the cloud has no broadcast", blurb: "How AWS, Azure and GCP answer ARP for you, what breaks because of it, and adding a second NIC." },
    { n: 4, file: "04-vlans.html", title: "VLANs: two networks on one cable", blurb: "What a VLAN is, why 802.1Q tags exist, and how one physical NIC carries both networks." },
    { n: 5, file: "05-netplan.html", title: "Netplan: describing a host's network in YAML", blurb: "How Ubuntu configures NICs, VLANs, bridges and routes, and how to change them without locking yourself out." },
    { n: 6, file: "06-kvm-host-networking.html", title: "KVM hosts: bridges, the host firewall and load balancing", blurb: "How a VM's NIC reaches the network, where the host firewall and NAT sit, and the commands to inspect it all." }
  ]
};
