---
title: Multicast & IGMP
description: How IP multicast works, why ST 2110 depends on it, and what IGMP does to keep traffic controlled on broadcast networks.
---

IP multicast is the delivery mechanism that makes ST 2110 practical at scale. Without it, sending a single 3 Gbps uncompressed video stream to ten receivers would require 30 Gbps of sender bandwidth — one unicast copy per receiver. With multicast, the sender transmits once and the network replicates the stream only where it is needed.

IGMP (Internet Group Management Protocol) is what keeps this replication controlled. It is how receivers tell the network which streams they want, and how switches decide which ports to forward traffic to.

---

## The DA Analogy

SDI engineers know distribution amplifiers. One input, multiple outputs — the DA replicates the signal with no degradation.

IP multicast is a software-defined DA with essentially unlimited fan-out. Instead of buying a 1-to-32 DA card, you configure a multicast group address and any number of devices can subscribe to it. The switch fabric handles the replication. When a receiver stops watching, it leaves the group and the switch stops forwarding — no equivalent in the hardware DA world.

The key difference: a DA is always on. Multicast is demand-driven. Streams only flow to ports where something has actively asked for them.

---

## Unicast vs Multicast vs Broadcast

These three terms have precise network meanings. The word "broadcast" has a different meaning in networking than it does in television.

**Unicast** — One sender, one receiver. A dedicated stream from source to destination. Each additional receiver requires an additional copy from the sender. This is how most IT traffic works (web, file transfer, etc.). For uncompressed video at scale, unicast is impractical — the sender bandwidth multiplies with every receiver.

**Multicast** — One sender, many receivers. The sender transmits once to a group address. The network delivers the stream only to subscribers. This is how ST 2110 video flows.

**Network Broadcast** — One sender, all devices on a network segment. No subscription required; every device on the subnet receives the traffic. Broadcast is not used for media delivery. It is used for network housekeeping (ARP, DHCP). Uncontrolled broadcast would flood every device on the network with every stream — completely impractical for a video facility.

---

## Multicast Addresses

IPv4 multicast uses addresses in the range `224.0.0.0` through `239.255.255.255`.

That range is divided into subranges with different purposes:

| Range | Purpose |
|---|---|
| `224.0.0.0/24` | Link-local (routers only, TTL=1). Not for media. |
| `224.0.1.0` – `238.255.255.255` | Globally scoped multicast (routable on the internet) |
| `239.0.0.0/8` | Administratively scoped (RFC 2365) |

ST 2110 facilities use `239.0.0.0/8`. This is the administratively scoped range — equivalent to RFC 1918 private address space for unicast. Packets in this range are not routed on the public internet, which means your video multicast addresses will not collide with anything outside your facility.

Within `239.0.0.0/8`, your facility owns the whole /8 to allocate as it chooses. A common scheme:

```
239.1.x.x   — Primary network, video
239.2.x.x   — Secondary network (ST 2022-7), video
239.3.x.x   — Primary network, audio
239.4.x.x   — Secondary network, audio
239.5.x.x   — Ancillary data
```

The specific scheme does not matter; what matters is that you have one, it is documented, and everyone follows it. Without a written address plan, address conflicts become common as the facility grows.

---

## Source-Specific Multicast (SSM)

Multicast comes in two flavors. ST 2110 requires the newer one.

**Any-Source Multicast (ASM)** — A receiver joins a group address (e.g., `239.1.1.1`) and accepts packets from any sender transmitting to that address. If two devices accidentally send to the same group, the receiver gets both interleaved — corruption. ASM uses IGMPv2.

**Source-Specific Multicast (SSM)** — A receiver joins by specifying both the group address AND the sender's unicast IP (e.g., "I want `239.1.1.1` from `192.168.1.10` only"). Only packets from that specific source are delivered. This is robust against accidental source conflicts. SSM uses IGMPv3.

ST 2110 mandates SSM. The SDP `a=source-filter` line carries the sender IP that receivers use for the SSM join. This is why the source IP must be correct in the SDP — it is not just metadata, it is operationally required for joining the stream.

---

## How IGMP Works

IGMP is the protocol devices use to communicate with the nearest switch (or router) about multicast group membership. Think of it as the subscription mechanism.

### Joining a Stream

When a receiver wants a multicast stream, it sends an **IGMP Membership Report** (IGMPv3 calls this a "join"). The message says: "I want traffic for group `239.1.1.1` from source `192.168.1.10`."

The switch (running IGMP snooping — see below) sees this report and starts forwarding that multicast stream to the port the receiver is connected to.

### Leaving a Stream

When a receiver no longer needs a stream, it sends an **IGMP Leave** message. The switch stops forwarding that stream to that port (after confirming no other devices on the port still need it). This is how bandwidth is released — the stream stops flowing where it is not needed.

### The IGMP Querier

Switches need to periodically verify which multicast groups are still needed. The **IGMP Querier** sends periodic **Membership Query** messages to all devices. Receivers respond with their current group memberships. If no receiver responds for a group, the switch ages out that forwarding entry and stops forwarding.

Every multicast domain needs exactly one IGMP Querier. In a pure Layer 2 network, this is usually one of the switches configured for the querier role. In a routed network, the first-hop router typically acts as querier. Deploying zero queriers means memberships eventually time out and streams disappear. Deploying multiple queriers without coordination causes query storms.

---

## IGMP Snooping

This is the most important IGMP concept for ST 2110 facilities, and the most common source of multicast problems.

Without IGMP snooping, a switch treats multicast traffic exactly like broadcast: it sends every multicast stream out every single port. In a 2110 facility with hundreds of streams at 1.5–3 Gbps each, this would immediately saturate every device's receive interface.

**IGMP snooping** is a switch feature that inspects IGMP messages passing through the switch and builds a table of which ports have joined which multicast groups. The switch then forwards each multicast stream only to the ports that have joined it.

IGMP snooping must be enabled on every switch in a ST 2110 facility. It is often enabled by default on managed switches, but confirm this. On some platforms it must be enabled globally and then per-VLAN.

What happens without it:

- Every video, audio, and ancillary stream floods every port
- Every NIC on every device receives all traffic, regardless of whether it has joined
- Devices that cannot handle the load drop packets or lock up
- Networks appear to "work" for a single stream but catastrophically fail when multiple streams are present

---

## IGMP Versions

| Version | SSM Support | Notes |
|---|---|---|
| IGMPv1 | No | Obsolete. Do not use. |
| IGMPv2 | No | ASM only. Adequate for some legacy systems, not ST 2110. |
| IGMPv3 | Yes | Required for ST 2110 SSM joins. Default on modern equipment. |

Most modern switches and endpoints default to IGMPv3. However, check your switch configuration explicitly. Some switches default to IGMPv2 for backwards compatibility, which means SSM joins fall back to ASM and the source-filter is ignored.

---

## Port Numbers

RTP streams use a pair of adjacent port numbers:

- **Even port**: RTP data (the actual media)
- **Odd port** (even + 1): RTCP control

A video stream on port `5000` uses port `5001` for RTCP. An audio stream on port `5002` uses `5003` for RTCP. ST 2110 specifies that the base port must always be even.

RTCP carries receiver reports — packet loss statistics, jitter measurements, and timing information. In a well-configured ST 2110 system, RTCP traffic is minimal but present. Some implementations send only RTP and suppress RTCP; this is technically non-conformant but common.

---

## ST 2022-7 Redundancy: Two Addresses per Stream

ST 2022-7 Seamless Protection Switching requires two complete, independent network paths carrying identical content. This means:

- Two physical networks (typically called the A network and B network, or Red and Blue)
- Two NICs in every device (one per network)
- Two separate multicast addresses for every stream — one per network

A camera's video stream in a 2022-7 facility might appear as:

| Network | Multicast Address | Source IP |
|---|---|---|
| A (primary) | `239.1.1.1` | `192.168.1.10` |
| B (secondary) | `239.2.1.1` | `192.168.2.10` |

Receivers join both groups simultaneously on their respective network interfaces. The 2022-7 engine in the receiver compares RTP sequence numbers from both streams and selects the best packet. If one network fails entirely, the receiver seamlessly continues on the other with no visible glitch. If both networks deliver the same packet, the duplicate is discarded.

---

## Practical Address Planning

A multicast address plan should be created before commissioning and maintained as the facility evolves. Typical approach:

**Allocate blocks by type and redundancy leg:**

```
239.1.0.0/16   Primary network video
239.2.0.0/16   Secondary network video
239.3.0.0/16   Primary network audio
239.4.0.0/16   Secondary network audio
239.5.0.0/16   Ancillary data (both legs)
```

**Within a block, allocate by source:**

```
239.1.1.x      Camera 1 video streams (multiple flows)
239.1.2.x      Camera 2 video streams
239.1.10.x     Graphics / playout
239.1.20.x     Multiviewers and monitoring
```

**Document every assignment** in a spreadsheet or IPAM system, with columns for multicast address, SSRC, source IP, stream name, format, and current assignment status. The discipline required is similar to managing a routing switcher I/O map — everyone working on the facility needs to reference the same document.

---

## Routing Multicast Between Subnets

Within a single Layer 2 network, IGMP and switch-level snooping handle everything. Multicast does not need a router.

When streams must cross Layer 3 subnet boundaries — for example, between a studio floor network and an MCR network on different VLANs — you need multicast routing. The relevant protocols are:

**PIM-SM (Protocol Independent Multicast — Sparse Mode)** — Standard for routed multicast. Requires a Rendezvous Point (RP) for ASM; for SSM, PIM-SSM mode is used which does not require an RP.

Most ST 2110 facilities try to avoid Layer 3 multicast routing by keeping the entire production network as one large Layer 2 domain, or by using controlled VLAN segmentation. Multicast routing adds complexity and is a common point of failure. Where it is required, it needs careful design.

The practical advice: if your facility is entirely within a single building or campus and you have control of the switching infrastructure, keep everything on one Layer 2 domain and avoid routing multicast until you have a specific reason to introduce it.
