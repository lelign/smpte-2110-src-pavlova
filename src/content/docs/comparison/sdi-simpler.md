---
title: Where SDI Is Simpler
description: An honest assessment of areas where SDI remains less complex than ST 2110 — plug-and-play cabling, deterministic latency, single-domain troubleshooting, and operational familiarity.
---

ST 2110 offers real advantages at scale, but the transition from SDI is not all upside. There are genuine areas where SDI is operationally simpler, and acknowledging them honestly is more useful than marketing copy. This page gives an unvarnished assessment of where SDI holds the advantage so engineers can make informed decisions.

---

## 1. Plug-and-Connect Simplicity

**SDI advantage:** Connect a BNC cable between two devices and you have a working signal path. There is no IP address configuration, no multicast group subscription, no SDP negotiation, no NMOS registration, and no switch configuration required. A $20 BNC barrel connector and a reel of Belden 1694A are the only materials needed.

This is not a small thing. A camera operator can plug a monitor into a camera's SDI output on a location shoot without networking knowledge, without consulting IT, and without any infrastructure beyond the cable itself.

**IP trade-off:** An ST 2110 receiver must be assigned an IP address, the sender must be discovered (via NMOS IS-04 or manual SDP), multicast must be subscribed (via IGMP), the switch must have multicast routing configured (PIM-SSM or IGMP snooping), and PTP timing must be present and locked before any video flows. Each of these steps is manageable in a well-designed system, but none of them are zero-effort.

---

## 2. Deterministic Fixed Latency

**SDI advantage:** SDI latency is a function of cable length only: approximately 5 ns/m for coaxial cable. A 100 m run adds 500 ns. This is fixed, measurable, calculable, and completely predictable. There is no queuing, no buffer, no protocol overhead, and no variation.

For live production applications — IEM monitoring, confidence monitoring, commentary, intercom — predictable latency matters as much as absolute latency. SDI delivers both.

**IP trade-off:** ST 2110 introduces buffering latency at the receiver (the read pointer sits behind the write pointer to absorb network jitter). Typical receiver buffer depths run 1–2 ms for uncompressed video and 1–4 ms for audio. This is small but non-zero, variable between implementations, and affected by network conditions. Hitless ST 2022-7 redundancy adds additional buffer depth. Low-latency configurations reduce this but require tighter jitter tolerance from the network.

---

## 3. No Bandwidth Planning

**SDI advantage:** The wire rate of an SDI signal is fixed by the standard: 270 Mb/s for SD, 1.485 Gb/s for HD, 2.97 Gb/s for 3G, 5.94 Gb/s for 6G, 11.88 Gb/s for 12G. Connect the cable, and that is the bandwidth consumed — full stop. There is no burst traffic, no variable-rate encoding, no competing flows to worry about.

Capacity planning for an SDI router is simple arithmetic: number of ports × bitrate of the signal. No bandwidth engineering is required.

**IP trade-off:** An ST 2110 network carries many flows simultaneously, each with its own payload rate, plus RTP headers, UDP headers, IP headers, and Ethernet headers. Oversubscription must be avoided. Switch buffer depth, ECMP hashing, multicast replication load, and control plane traffic must all be factored into the design. This requires actual network engineering — something SDI never demanded of broadcast staff.

---

## 4. No Network Design Required

**SDI advantage:** Buy an SDI router. Rack it. Connect cables. The topology is determined by what plugs in where. There are no spanning tree decisions, no VLAN assignments, no QoS policies, no routing protocols, no MTU considerations, and no leaf-spine architecture to design. A broadcast engineer with no networking background can design, install, and operate an SDI routing system correctly.

**IP trade-off:** An ST 2110 network requires deliberate network design: leaf-spine topology for large systems, ECMP for load balancing, IGMP snooping (and sometimes PIM-SSM) for multicast, DSCP marking and queue policies for QoS, jumbo frames (9000-byte MTU) for efficiency, and PTP-aware switches for timing. This is real network engineering work. Done well it is reliable; done poorly it creates subtle, intermittent faults that are difficult to diagnose.

---

## 5. Signal Integrity Directly Observable

**SDI advantage:** Connect an oscilloscope to an SDI signal and you can see the eye pattern — the superimposed waveform of every possible bit transition. A good signal has a clear, open eye. A marginal signal shows a closing eye. A failing signal shows a closed eye. The physics of the signal's health are directly visible. Cable equalisation can be adjusted, the signal level checked, and return loss measured — all with standard RF test equipment that broadcast engineers have used for decades.

**IP trade-off:** IP network health is not directly visible in this way. Packet error rates, dropped packets, and jitter are observable with specialist tools (Wireshark, Spirent, dedicated IP monitoring appliances), but the relationship between a network impairment and its effect on a video stream is indirect and requires multiple layers of interpretation. A packet loss event visible in a network analyser does not tell you which video stream was affected or what the viewer saw.

---

## 6. Single-Domain Troubleshooting

**SDI advantage:** When an SDI signal fails, the problem is always in the SDI domain. Check the cable. Check the connectors. Check the routing switcher. Check the source device. There is a finite, well-understood list of failure modes, and experienced engineers can diagnose most of them with a waveform monitor, a cable tester, and intuition developed over years of working with the same technology.

Troubleshooting SDI does not require knowledge of IP networking, multicast protocols, PTP, or software-defined infrastructure.

**IP trade-off:** ST 2110 faults can originate in any of several domains simultaneously: the network (switch misconfiguration, dropped packets, IGMP failure), the timing system (PTP lock loss, boundary clock misconfiguration), the control layer (NMOS IS-04 registration failure, IS-05 connection management error), or the media device itself (SDP error, wrong multicast address). Diagnosing a fault requires the ability to interrogate all of these layers simultaneously, which demands a cross-domain skill set that does not yet exist widely in the broadcast industry.

---

## 7. No Expertise Boundary

**SDI advantage:** SDI is a purely broadcast technology. All the knowledge required to install, operate, and troubleshoot it lives within the broadcast engineering discipline. Broadcast engineers own the entire stack from the BNC connector to the router and back out.

This matters for staffing, training, and organisational responsibility. There is no ambiguity about who is responsible for an SDI problem.

**IP trade-off:** ST 2110 sits at the boundary between broadcast and IT. In most organisations these are separate departments with different management structures, different tool sets, and different vocabularies. Responsibility for the network often sits with IT staff who have no broadcast knowledge, while broadcast engineers who need the network to behave in specific ways (deterministic timing, multicast, QoS) may have limited authority over it. This organisational friction is a real operational challenge, independent of the technical complexity.

---

## 8. Format Auto-Detection

**SDI advantage:** SDI receivers automatically detect the incoming format from the signal itself. Connect a 1080i/59.94 signal to any SDI router or monitor and it locks to the format without configuration. Engineers can freely switch between formats at a router input without touching any settings on downstream equipment.

**IP trade-off:** ST 2110 receivers must be told what they will receive via an SDP (Session Description Protocol) file before they can decode the stream. The SDP describes the payload type, clock rate, sampling, bit depth, width, height, and frame rate. If the SDP does not match the incoming stream, the receiver fails. Changing format means updating and re-distributing the SDP — this can be automated via NMOS IS-05, but it is an additional step that SDI simply does not require.

---

## 9. Mature Interoperability

**SDI advantage:** SDI interoperability has been refined over more than 30 years. SMPTE 292M was published in 1998. Every vendor's HD-SDI output works with every vendor's HD-SDI input. There are virtually no interoperability edge cases remaining in SD, HD, and 3G SDI.

This maturity means procurement decisions are uncomplicated. Mix brands freely. Legacy equipment from 2005 still works with equipment purchased today.

**IP trade-off:** ST 2110 interoperability is improving but not yet frictionless. The NMOS specifications have become the practical standard for discovery and connection management, but implementations vary. PTP compliance varies between devices and boundary clock behaviour is not always predictable. The AMWA NMOS Sandbox and vendor interoperability events (JT-NM Tested) are addressing this, but engineers deploying mixed-vendor ST 2110 systems still encounter integration work that SDI does not require.

---

## 10. Simple Redundancy

**SDI advantage:** SDI redundancy is operationally simple: run a second cable from source to destination, connect both to a changeover unit (a protection switch), and define which path is primary. If the primary signal fails — detected by loss of signal or loss of lock — the changeover unit switches to the secondary in one frame or less. The entire scheme is comprehensible, manually testable, and requires no software.

**IP trade-off:** ST 2022-7 hitless redundancy is technically superior — it operates at the packet level with no glitch — but it is more complex to configure and verify. Both network paths must be isolated (different switches, different physical routes), the sender must duplicate all packets to both paths, and the receiver must run the sequence number reconstruction algorithm. Verifying that redundancy is actually functioning correctly requires tooling that can inject faults on one network path and confirm seamless receiver operation — an active test that most broadcast operations do not yet perform routinely.

---

## Summary

| Area | SDI | ST 2110 |
|------|-----|---------|
| Initial setup | Plug cable, done | IP config, multicast, PTP, NMOS required |
| Latency | Fixed, deterministic | Buffered, 1–4 ms typical |
| Bandwidth planning | Not required | Network engineering required |
| Network design | Not required | Leaf-spine, QoS, ECMP, IGMP |
| Signal monitoring | Eye pattern on oscilloscope | Multi-layer IP tooling |
| Fault domain | Single domain (SDI) | Multi-domain (network, timing, control, media) |
| Expertise required | Broadcast only | Broadcast + IT networking |
| Format detection | Automatic from signal | SDP required before decode |
| Interoperability | Mature, frictionless | Improving, some integration work remains |
| Redundancy | Simple changeover unit | ST 2022-7, requires path isolation verification |

None of these SDI advantages are reasons to avoid ST 2110 in applications where IP's strengths are decisive. But they are real costs that belong in any honest comparison.
