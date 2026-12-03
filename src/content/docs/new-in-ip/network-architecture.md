---
title: Network Architecture
description: How leaf-spine topology, VLANs, QoS, and ST 2022-7 dual networks form the standard architecture for ST 2110 broadcast IP facilities — and how to size them.
---

Broadcast engineers know SDI infrastructure. A 3G-SDI router is a physical crosspoint matrix: one input, one output, one wire per route. Capacity is explicit and visible. Bandwidth is dedicated per cable. If Camera 3 is plugged into input 3 and Monitor 7 is plugged into output 7, the route from 3 to 7 works at 3 Gbps regardless of what everyone else in the facility is doing.

An IP network works entirely differently. Every link is **shared**. The same 25GbE cable that carries Camera 3's video also carries Camera 1, Camera 5, and possibly management traffic. Whether all of those streams can coexist at full rate simultaneously depends on how the network is designed.

Getting that design right is not optional. A poorly designed network will produce intermittent packet loss that looks like equipment faults. A well-designed one will be as reliable as SDI and far more flexible.

## Why Not a Standard IT Network?

Enterprise IT networks are designed for TCP workloads: web servers, file transfers, email. TCP traffic is self-regulating — if the network drops packets, TCP slows down and retries. Latency of tens of milliseconds is acceptable. Occasional congestion is managed by protocol.

Uncompressed video over UDP is none of these things. A dropped packet does not retransmit. Latency requirements are measured in microseconds for PTP, and milliseconds for media transport. Traffic is constant-rate and cannot back off. A switch that works beautifully for a corporate office will fail in production in a broadcast IP facility.

Three-tier hierarchical networks — access, distribution, core — compound these problems. Traffic between two leaf devices must travel up through distribution and back down: extra hops mean extra latency and more points of potential congestion. Broadcast IP networks need a different architecture.

## Leaf-Spine (Clos) Topology

The standard architecture for ST 2110 facilities is **leaf-spine**, also called a Clos network after the mathematician who analyzed its properties in 1953.

The structure is simple:

- **Leaf switches** connect to endpoints — cameras, servers, production switchers, multiviewers, monitor processors, gateways. Leaf ports are typically 10GbE or 25GbE.
- **Spine switches** interconnect all the leaf switches. Every leaf connects to every spine with high-speed uplinks, typically 100GbE.
- There is no tier above the spine. Spine switches connect only to leaves, not to each other.

```
[Leaf 1] ─── [Spine 1]
[Leaf 1] ─── [Spine 2]
[Leaf 2] ─── [Spine 1]
[Leaf 2] ─── [Spine 2]
[Leaf 3] ─── [Spine 1]
[Leaf 3] ─── [Spine 2]
```

Every leaf can reach every other leaf through exactly one spine hop. Traffic from Camera 3 (on Leaf 1) to a multiviewer (on Leaf 3) travels: Leaf 1 → Spine → Leaf 3. Always two hops, regardless of how large the network grows. Latency is predictable.

The SDI analogy: the leaf-spine fabric is the router. The entire switch fabric provides any-to-any connectivity at wire speed. The difference is that instead of a single physical crosspoint matrix, you have a distributed fabric where every device can communicate with every other device simultaneously at full rate.

### Non-Blocking Design

The key property of a properly designed leaf-spine network is that it is **non-blocking**: every device can transmit to every other device at full port speed simultaneously without any port waiting for any other port. In SDI terms, it is a full matrix — no blocking.

Achieving non-blocking requires that the total uplink bandwidth from each leaf to the spine equals or exceeds the total access port bandwidth on that leaf. In practice, many facilities accept a small oversubscription ratio (typically 2:1 or 4:1) because not all ports transmit simultaneously at full rate. More on this under bandwidth planning below.

## Switch Requirements for ST 2110

Not all switches are suitable for broadcast IP. When evaluating or specifying switches, the relevant characteristics are:

**PTP boundary clock support with hardware timestamping.** PTP requires nanosecond-accurate timestamping of packets as they arrive and depart. Software timestamping introduces variation of hundreds of microseconds — completely unacceptable. Switches in a 2110 facility must support hardware PTP boundary clocks. This is not a feature on most enterprise switches; it is standard on broadcast-grade and datacenter-grade equipment.

**IGMPv3 snooping with fast-leave.** Multicast video streams must only travel to switch ports where a receiver has joined the multicast group. Without IGMP snooping, multicast floods to every port, consuming all available bandwidth. Fast-leave ensures that when a receiver leaves a group, the switch stops forwarding to that port immediately rather than waiting for a query/response cycle.

**Adequate buffer depth.** Switch buffers absorb traffic bursts without dropping packets. The required buffer depth depends on the sender types in the facility (see [Traffic Shaping](/new-in-ip/traffic-shaping/)). Wide senders require deeper buffers. A common minimum specification for ST 2110 fabric switches is 16 MB of shared packet buffer per ASIC.

**Non-blocking architecture.** The switch's internal fabric must not oversubscribe ports relative to each other. Port-to-port latency should be well under 1 ms (cut-through switching delivers sub-10 µs port-to-port latency on some platforms).

**Port speeds.** Access ports at 10GbE or 25GbE; spine uplinks at 100GbE. Some large facilities use 400GbE spine uplinks. For smaller installations, all-25GbE leaf switches with 100GbE uplinks are the common starting point.

### Common Platforms

Switch vendors commonly deployed in ST 2110 facilities include Arista (7050/7060/7280 series), Cisco Nexus (9000 series), and NVIDIA/Mellanox (Spectrum series). All three support PTP boundary clocks, deep buffers, and the port speeds needed for broadcast IP. The specific model selection depends on port count, buffer size, and PTP performance requirements. This is not an endorsement of any vendor — verify PTP performance against your specific timing requirements with independent measurement.

## VLANs: Traffic Separation

A single physical network carries different types of traffic that have different characteristics and security requirements. VLANs separate these into logically distinct networks on the same physical infrastructure.

A typical ST 2110 facility uses 2–4 VLANs:

| VLAN | Traffic | Notes |
|------|---------|-------|
| **Media** | ST 2110 video, audio, ancillary RTP streams | Highest bandwidth, UDP only |
| **PTP** | IEEE 1588 timing packets | Sometimes combined with Media VLAN |
| **Management** | NMOS, device configuration, SNMP, SSH | Lower bandwidth, mixed TCP/UDP |
| **Out-of-band** | Switch management, console access | Isolated from production traffic |

The Media VLAN carries the actual content streams. It should be isolated so that a misbehaving device on the management network cannot flood the Media VLAN with traffic. NMOS IS-04/IS-05 traffic runs on the Management VLAN — a controller querying the Registry does not generate media-VLAN traffic.

PTP is sometimes placed on its own VLAN to ensure it receives the highest-priority treatment and is not affected by media traffic bursts competing for switch resources. In smaller facilities it is often carried on the Media VLAN with DSCP priority marking to distinguish it.

## QoS: Prioritizing Traffic

Within each VLAN, different traffic types compete for the same uplinks. QoS (Quality of Service) policies mark and schedule packets to ensure that critical traffic — media streams, PTP — is never delayed by less time-sensitive traffic like management API calls.

The standard mechanism is **DSCP marking**: a 6-bit field in the IP header that identifies the traffic class. Senders mark their packets; switches use the DSCP value to place packets in priority queues.

Common DSCP assignments for ST 2110 facilities:

| Traffic type | DSCP value | Queue priority |
|-------------|------------|----------------|
| PTP (IEEE 1588) | CS7 (56) | Highest |
| ST 2110 media | CS6 (48) or DSCP 46 (EF) | High |
| NMOS / management | CS2 (16) or default | Normal |
| Best-effort | Default (0) | Lowest |

Switches should be configured to **trust DSCP markings** from known devices and re-mark or drop markings from untrusted sources. A device that incorrectly marks its management traffic as CS7 can preempt PTP packets — a difficult fault to diagnose.

## ST 2022-7: Dual-Network Redundancy

ST 2022-7 defines **seamless protection switching** over dual redundant networks. It is the IP equivalent of dual-feed redundancy in SDI, but more elegant.

The architecture uses two physically separate networks, typically called **Red** and **Blue** (or Network A and Network B). Each network is a complete, independent leaf-spine fabric with its own switches, its own cabling, and its own PTP grandmaster.

Every device in the facility has **two network interfaces**: one connected to Red, one connected to Blue. Senders transmit identical streams on both networks simultaneously, using different multicast addresses. Receivers listen on both networks and implement the **hitless merge** algorithm: they pass through whichever packet from each pair arrives first and discard the duplicate.

```
Sender ──── Red Network ──────── Receiver
        └── Blue Network ─────── Receiver (merges both)
```

If Red fails — a switch crashes, a cable is cut, a fiber is broken — the receiver has already been receiving from Blue and continues without interruption. There is no switchover, no glitch, no frame drop. The redundancy is genuinely seamless because the receiver is always using both paths.

The cost of ST 2022-7 is approximately doubling the network hardware (two complete fabrics) and requiring two NICs per device. The benefit is protection equivalent to or better than dual-path SDI coaxial redundancy — and unlike SDI, the switch happens at the receiver without any router command.

## Bandwidth Planning

Every link in an IP network is shared. Calculating whether the network can carry your intended workload requires knowing the number of streams, their bitrates, their sender types, and the oversubscription ratio at each uplink.

### Stream Bandwidth

Approximate bitrates for common uncompressed formats:

| Format | Approximate bitrate (ST 2110-20) |
|--------|----------------------------------|
| 1080i25 (50 fields) 10-bit 4:2:2 | 1.24 Gbps |
| 1080i29.97 (59.94 fields) 10-bit 4:2:2 | 1.49 Gbps |
| 1080p50 10-bit 4:2:2 | 2.49 Gbps |
| 1080p59.94 10-bit 4:2:2 | 2.97 Gbps |
| 2160p25 10-bit 4:2:2 | 4.98 Gbps |
| 2160p50 10-bit 4:2:2 | 9.95 Gbps |
| 2160p59.94 10-bit 4:2:2 | 11.88 Gbps |

Add audio: a single AES67 audio stream (48 kHz, 16 channels, 24-bit, 1ms packet time) is approximately 18.4 Mbps payload — small but not zero, especially when you have dozens of them.

### Oversubscription

A leaf switch with 48 × 25GbE access ports and 6 × 100GbE uplinks has:
- Access capacity: 48 × 25 = 1,200 Gbps
- Uplink capacity: 6 × 100 = 600 Gbps
- Oversubscription ratio: 2:1

A 2:1 oversubscription means the uplinks can only carry half the total access port bandwidth simultaneously. Whether this is acceptable depends on your traffic matrix: if the 48 devices are cameras all sending to a production switcher on a different leaf, every stream crosses the uplink. If many devices are communicating with devices on the same leaf (same-leaf traffic never crosses the spine), the effective oversubscription is lower.

As a practical rule, **never design for sustained uplink utilization above 80%**. Media traffic does not have headroom for congestion control. At 100% utilization, packets drop. Budget for peaks.

### Sizing Examples

These are starting points, not prescriptions. Actual requirements depend on your traffic matrix, sender types, and redundancy approach.

**Small production (6 cameras, 1080i HD, single network):**
- 6 cameras × 1.485 Gbps = ~9 Gbps camera video
- Add audio, ancillary, management: ~12 Gbps total
- Comfortable on 2 spine switches, 2 leaf switches, 2 × 100GbE uplinks per leaf

**Medium production (16 cameras, 1080i HD, with ST 2022-7):**
- 16 × 1.485 Gbps = ~24 Gbps camera video per network
- Add return feeds, monitoring, multiviewer: ~60 Gbps per network
- 2–4 spine, 4–8 leaf, 4 × 100GbE uplinks per leaf, times two networks

**Large production (24 cameras, 2160p UHD, with ST 2022-7):**
- 24 × 11.88 Gbps = ~285 Gbps camera video per network
- Add full monitoring, production, intercom video: 500–700 Gbps per network
- 4+ spine, 8+ leaf, 8+ × 100GbE uplinks per leaf, times two networks

At UHD scale, the spine uplinks become 400GbE or multiple bonded 100GbE links. Planning a large UHD facility requires detailed per-leaf traffic matrix analysis, not rule-of-thumb estimates.

## Practical Design Sequence

When designing a new facility network:

1. **Inventory all senders and receivers** — list every device, its format, and whether it is a Narrow or Wide sender.
2. **Build the traffic matrix** — for each leaf, calculate the total bandwidth of streams that must cross the uplinks (same-leaf traffic stays local).
3. **Size the uplinks** — calculate the oversubscription ratio and verify it stays under 80% at peak.
4. **Select switches** — verify PTP boundary clock support, buffer depth adequate for your sender types, and port count.
5. **Design VLANs** — separate media, PTP, and management traffic from the start.
6. **Configure QoS** — apply DSCP marking and queue policies before any streams are live.
7. **Add redundancy** — if ST 2022-7, design the second network as a mirror of the first, with independent power, switches, and fiber paths.

One principle above all: network design decisions made at installation time are very difficult to change later. A switch that lacks PTP hardware support cannot be patched to add it. An oversubscribed uplink cannot be fixed without adding ports or switches. Design conservatively.

## Related Topics

- **[Traffic Shaping](/new-in-ip/traffic-shaping/)** — How sender types affect switch buffer requirements
- **[Multicast](/new-in-ip/multicast/)** — IGMP snooping and multicast group management on the switch fabric
- **[PTP Timing](/new-in-ip/ptp/)** — Why hardware PTP support in switches matters and how boundary clocks work
- **[NMOS](/new-in-ip/nmos/)** — Management and control traffic that rides the management VLAN
