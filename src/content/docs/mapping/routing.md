---
title: Routing & Switching
description: How SDI router crosspoints and control protocols map to IP multicast and NMOS connection management.
---

The SDI router is the physical crosspoint at the centre of a traditional broadcast facility — a matrix of inputs and outputs where any source can be switched to any destination. In an IP facility, that role is distributed across the network: sources join multicast groups, receivers subscribe to the flows they need, and connection management is handled by software using NMOS IS-05. This page maps router concepts (crosspoint, level, tie-line, salvo) to their IP equivalents and explains how routing control translates.

## Core Concept Mapping

| SDI Concept | IP / ST 2110 Equivalent | Notes |
|---|---|---|
| Crosspoint router | Network switch + IGMP multicast | Routing is logical, not physical |
| Router I/O port | Switch port (SFP/QSFP) | Physical layer only; routing is handled by the network |
| Crosspoint (switch connection) | IGMP join / leave | Receiver subscribes to a multicast group address |
| Router level (video, audio, data) | Separate ST 2110 flows (20, 30, 40) | Each essence type is an independent multicast stream |
| Tie-line | Network path (no equivalent concept) | Any switch port can reach any other port; tie-lines don't exist |
| Distribution amplifier (DA) | Multicast replication | Any number of receivers can join the same group |
| SDI patch panel | Fiber patch at switch ports, or software connection management | Physical layer patching still exists for fiber; IP connections are software-defined above that |
| Router control panel | NMOS broadcast controller UI | Software application talking IS-05 to devices |
| Router control protocol (SW-P-08, etc.) | NMOS IS-05 REST API | See Control & Management for protocol detail |
| Salvo (bulk route) | IS-05 bulk API endpoint | Multiple connections activated in a single API call |
| Clean switch | Receiver-side buffer / seamless switching (ST 2022-7) | See note below |

## How SDI Routing Works

An SDI router is a physical crosspoint matrix. Each input and each output has a dedicated connection on the matrix PCB. When you route input 12 to output 47, a crosspoint is closed — the signal flows through dedicated copper or fibre, with dedicated bandwidth guaranteed from source to destination. No other signal shares that path. The router size (e.g. 288×288, 576×576, 1152×1152) is fixed at manufacture. A 288×288 router has 288 physical input buffers and 288 physical output drivers. You cannot exceed that without purchasing a larger frame.

Router control is handled over a serial or TCP connection to the router's control card using proprietary protocols. SW-P-08 (Probel/Snell) and GVG Native Protocol (NP) are the most common, with Leitch and Utah Scientific variants also common in larger facilities. The control panel translates button presses into crosspoint commands and sends them to the router frame.

## How IP Routing Works

In an IP facility, there is no crosspoint matrix. Sources continuously transmit UDP multicast packets onto the network. The packets are addressed to a multicast group IP address (typically in the 239.x.x.x range per RFC 2365). Those packets sit on the network; no destination receives them unless it explicitly subscribes.

A receiver requests a stream by sending an IGMP (Internet Group Management Protocol) Join message to its local switch port, naming the multicast group address for the stream it wants. The switch updates its IGMP snooping table and begins forwarding packets for that group to that port. To stop receiving a stream, the receiver sends an IGMP Leave. From the network's perspective, this is the entire routing operation.

The NMOS IS-05 controller sits above this. When an operator makes a routing decision, the controller sends an HTTP PUT request to the receiver device's IS-05 API endpoint. The receiver then configures its network interface to join the appropriate multicast group and begins accepting packets. The switch responds to the IGMP join automatically.

## Router Size: Fixed vs. Unlimited

| | SDI Router | IP Network |
|---|---|---|
| Maximum inputs | Fixed at manufacture (e.g. 1152) | No fixed limit |
| Maximum outputs | Fixed at manufacture (e.g. 1152) | No fixed limit |
| Adding capacity | Purchase additional frame or expansion cards | Add switch ports, uplinks, or spine switches |
| Cost model | Large capital expenditure, all upfront | Incremental — buy switches as needed |
| Bandwidth per path | Dedicated, guaranteed | Shared switch fabric; requires proper QoS and network design |

A 3G-SDI signal is 2.97 Gbit/s. A 48-port 25GbE switch gives you substantial headroom per port. A 100GbE spine link can carry roughly 33 simultaneous 3G-SDI-equivalent ST 2110-20 streams. Network design — oversubscription ratios, spine/leaf topology — replaces router frame capacity planning.

## Distribution: DAs vs. Multicast

In SDI, sending one source to multiple destinations requires distribution amplifiers. Each output of the DA is a separate physical signal, consuming router outputs and DA hardware. Fan-out is limited and costs money per output.

In IP, multicast replication is handled by the network infrastructure. When five receivers join the same multicast group, the switch replicates the packets to all five ports — with zero signal degradation (it is a digital copy) and no additional cost per destination. Fan-out is effectively unlimited. Adding the hundredth receiver costs no more than adding the first. This is one of the most tangible advantages of IP routing for large facilities.

## Router Control Protocols vs. IS-05

| SDI Control Protocol | Character | IS-05 Equivalent |
|---|---|---|
| SW-P-08 (Probel/Snell) | Serial (RS-422) or TCP, binary, decades-old | HTTP PUT to `/x-nmos/connection/v1.1/single/receivers/{id}/staged` |
| GVG Native Protocol (NP) | TCP, text-based, proprietary | Same IS-05 endpoint |
| Leitch Protocol | Serial/TCP, proprietary | Same IS-05 endpoint |
| Utah Scientific | Proprietary TCP | Same IS-05 endpoint |

IS-05 uses standard HTTP and JSON. A routing command is a PUT request with a JSON body specifying the sender ID and transport parameters (multicast address, port, interface IP). The receiver acknowledges with the staged configuration; activation can be immediate or scheduled. WebSocket subscriptions to the IS-04 registry provide real-time state change notifications to control panels.

Gateway devices exist that translate SW-P-08 commands to IS-05 API calls, allowing legacy control panels and automation systems to drive an IP infrastructure without replacement.

## Salvo vs. Bulk API

An SDI salvo fires multiple crosspoint switches simultaneously, typically used for panel-based routing of a multi-level signal (video + 16 audio channels + ANC data routed as a group). The router executes all crosspoints in a single internal operation.

IS-05 provides a bulk endpoint: `POST /x-nmos/connection/v1.1/bulk/receivers` accepts an array of receiver configurations in a single request. The controller sends one HTTP call containing all routing changes; the receiving devices activate them. For large salvos across many receivers, the network round-trip time for each individual PUT request would be prohibitive — the bulk endpoint addresses this.

## Clean Switch

SDI routers can perform a clean switch — transitioning between two sources during vertical blanking to avoid visible glitches. The router hardware detects sync timing on both sources and executes the crosspoint switch at the appropriate point in the signal.

In IP, the equivalent mechanism is seamless switching as defined in SMPTE ST 2022-7. The receiver accepts two identical streams on separate network paths (typically primary and secondary networks), comparing RTP sequence numbers and timestamps. When switching occurs, the receiver selects packets from whichever path arrives first and within tolerance. True seamless switching in ST 2110 requires dual-redundant network infrastructure and sender support for ST 2022-7.

Clean-cut switching (where a brief glitch is acceptable) simply involves the receiver joining the new multicast group and leaving the old one. The transition will have a short freeze or glitch as buffers drain and refill — equivalent to an unclean SDI switch.

## What You Lose: Visibility

The most significant operational difference is visibility. In an SDI facility, routing state is physically observable — you can trace a cable, probe a BNC, or read the crosspoint state directly from the router control panel. The signal either exists or it does not.

In an IP facility, routing is invisible at the physical layer. A connected fibre patch cable tells you nothing about what multicast groups are active. Troubleshooting a missing signal requires checking IGMP snooping tables on switches, verifying IS-05 device state, confirming multicast group memberships, and capturing packets to verify stream presence. This requires new tooling and diagnostic skills. Network monitoring platforms and IP media analyzers (covered in Monitoring & Test) are essential infrastructure, not optional add-ons.

## Summary

| Capability | SDI Router | IP Network |
|---|---|---|
| Routing visibility | Physical — trace the cable | Software — requires monitoring tools |
| Maximum size | Fixed at purchase | Effectively unlimited |
| Fan-out | Requires DA hardware | Multicast — zero cost per additional receiver |
| Reconfiguration speed | Milliseconds (crosspoint switch) | Milliseconds (IGMP join + IS-05 activation) |
| Redundancy | Dual-frame router with automatic failover | ST 2022-7 dual-path, or IGMP failover |
| Control protocol | SW-P-08, GVG NP, Leitch (proprietary) | NMOS IS-05 (open REST API) |
| Configuration complexity | Low — patch and route | High — IP addressing, multicast, SDP, NMOS |
