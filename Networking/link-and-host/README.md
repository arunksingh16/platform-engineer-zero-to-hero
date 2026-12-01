# Link and host networking

A six-lesson starter sub-course inside Networking fundamentals, for engineers new
to networking. It covers what happens below the IP layer and inside a host:
the things you meet when adding a network interface, putting a server on a VLAN,
editing Netplan or running VMs on KVM. Each lesson pairs an everyday analogy
("From the teacher") with the production reality ("From the engineer"), and has
an interactive lab, a by-hand exercise and a quiz.

| Lesson | Topic | Lab |
| --- | --- | --- |
| `01-nic-and-mac.html` | NICs, MAC addresses, frames, how a switch learns and floods | Send frames through a learning switch |
| `02-unicast-broadcast-multicast.html` | Unicast, broadcast, multicast, broadcast domains, IGMP snooping, ARP | One frame three ways; ARP step by step |
| `03-broadcast-in-the-cloud.html` | Why AWS, Azure and Google Cloud drop broadcast and answer ARP, what breaks (VRRP, gratuitous ARP, DHCP), adding a second NIC | Office LAN versus cloud VPC, per provider |
| `04-vlans.html` | VLANs, access and trunk ports, the 802.1Q tag, one NIC carrying several networks | Broadcasts in two VLANs with a trunk to a server |
| `05-netplan.html` | Netplan YAML, renderers, `netplan try`, cloud-init, policy routing for a second NIC | Build a file and see the interfaces it creates |
| `06-kvm-host-networking.html` | KVM, QEMU and libvirt, tap devices and bridges, NAT versus bridged, host firewall, load balancing, command cheat sheet | Step a packet through a KVM host in three scenarios |

The main course continues from here at the IP layer (`../01-follow-the-packet.html`).
Progress is stored under the `networking-link-host` key.

## Files

- `lessons.js`: lesson list, storage key, and `up` pointing to the Networking index.
- `link-host.css`: self-contained styles for the callouts, labs, hosts, frames and tables. The callout and lab rules match ByteSize's `bytesize.css` so the two courses look alike.
- `link-host.js`: the labs, each mounted on an element with `data-net="switch|cast|arp|cloud|vlan|netplan|kvm|map"`. No dependencies. Each lab host holds a `.no-js` block with the same outcome, so lessons read without JavaScript. Animations are skipped for `prefers-reduced-motion`.

Pages load `../../style.css` and `../../course.js` from the site root.

## Accuracy notes

Cloud behaviour was written against the providers' documented behaviour at the
time of writing, and should be re-checked when providers announce networking
changes: no broadcast or multicast between VMs in an AWS VPC, Azure VNet or Google
Cloud VPC (AWS Transit Gateway multicast is the exception called out); Azure
answers ARP with `12:34:56:78:9a:bc`; Google Cloud usually gives a VM a /32 with
the subnet routed via the gateway; reserved addresses per subnet are 5 (AWS),
5 (Azure) and 4 (Google Cloud). Second-NIC rules (AWS same AZ and hot attach,
Azure same VNet with the VM deallocated, Google Cloud one VPC network per NIC at
creation) can also change. Linux commands were written for current Ubuntu with
libvirt; table and chain names created by libvirt and Docker differ by version.
