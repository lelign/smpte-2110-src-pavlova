---
title: Standards Map
description: Complete reference of every standard involved in ST 2110 — SMPTE, IETF, IEEE, AES, AMWA NMOS, VSF, and EBU — with access notes and direct links to free versions.
---

ST 2110 is not a single standard — it is a stack of interdependent specifications from six publishing bodies. Understanding which organisation owns which spec, what each standard does, and how they relate is prerequisite knowledge for implementation work. This page maps the complete ecosystem.

Access notes use these labels: **Free** (available at no cost), **Paywalled** (purchase required), and **Free via programme** (available free under specific access programmes).

---

## Standards Hierarchy

```
Physical Layer (Ethernet, Fibre, Copper)
    IEEE 802.3 — Ethernet physical and MAC layer
    IEEE 802.1Q — VLANs and bridging

Transport Layer (IP, UDP, RTP)
    IETF RFC 768  — UDP
    IETF RFC 791  — IPv4
    IETF RFC 3550 — RTP (Real-time Transport Protocol)
    IETF RFC 3376 — IGMPv3

Timing (Clock Distribution)
    IEEE 1588 — PTP (Precision Time Protocol)
    SMPTE ST 2059-1 — PTP profile for broadcast
    SMPTE ST 2059-2 — PTP grandmaster/boundary clock requirements
    AES67 — PTP profile for audio

Media Transport (Essence over RTP)
    IETF RFC 4175 — Uncompressed video over RTP
    IETF RFC 3190 — Linear PCM audio over RTP (AES67 baseline)
    SMPTE ST 2110-20 — Video (references RFC 4175)
    SMPTE ST 2110-21 — Traffic shaping for video
    SMPTE ST 2110-30 — Audio PCM (references AES67)
    SMPTE ST 2110-31 — Audio AES3
    SMPTE ST 2110-40 — Ancillary data
    SMPTE ST 2110-22 — Compressed video (JPEG XS)

Redundancy
    SMPTE ST 2022-7 — Seamless protection switching

Session Description
    IETF RFC 4566 — SDP (Session Description Protocol)
    IETF RFC 4570 — SDP for multicast
    IETF RFC 7273 — RTP clock source signalling
    IETF RFC 8331 — RTP payload for SMPTE ST 291
    IETF RFC 8866 — SDP (updated)
    IETF RFC 9134 — RTP payload for JPEG XS

Discovery and Registration
    AMWA IS-04 — NMOS Discovery and Registration

Connection Management
    AMWA IS-05 — NMOS Connection Management

Network Control
    AMWA IS-06 — NMOS Network Control

Event and Tally
    AMWA IS-07 — NMOS Event and Tally

Audio Channel Mapping
    AMWA IS-08 — NMOS Audio Channel Mapping

System Parameters
    AMWA IS-09 — NMOS System Parameters

Control (Device-level)
    AMWA MS-05 / IS-12 — NMOS Control (NMOS Control Framework)

Interoperability Profiles
    VSF TR-03 — ST 2110-20 interoperability
    VSF TR-07 — ST 2022-7 interoperability
    EBU R 148  — Compound document for interop
    JT-NM TR-1001 — Joint taskforce profiles
```

---

## SMPTE Standards

SMPTE standards are **paywalled**. Individual standards cost approximately $75–$225 USD each. Members receive discounts. The SMPTE Digital Library provides subscription access. Purchase at [standards.smpte.org](https://standards.smpte.org).

| Standard | Title | Description | Access |
|----------|-------|-------------|--------|
| ST 2110-10 | System Timing and Definitions | Defines synchronisation requirements for all ST 2110 essence streams. Establishes RTP timestamp relationships to PTP media clock. Normative reference for all other ST 2110-xx standards. | Paywalled |
| ST 2110-20 | Uncompressed Active Video | Defines RTP payload for uncompressed video. References RFC 4175 for the packet format. Adds sampling, bit depth, colorimetry, and TCS signalling. The core video transport standard. | Paywalled |
| ST 2110-21 | Traffic Shaping and Delivery Timing | Defines two traffic shaping models (N-GBRR for narrow, W-GBRR for wide) that limit how video packets are distributed over a frame interval. Critical for preventing burst traffic from overwhelming switch buffers. | Paywalled |
| ST 2110-22 | Compressed Video | Defines carriage of compressed video (currently JPEG XS per ISO 21122) over RTP. Enables bandwidth-efficient transport with sub-frame latency. Used for remote production and WAN contribution. | Paywalled |
| ST 2110-30 | PCM Digital Audio | Defines RTP carriage of linear PCM audio. Builds on AES67. Supports flexible channel counts per flow, 48 kHz sample rate (44.1 kHz also defined), 16-bit and 24-bit depth. | Paywalled |
| ST 2110-31 | AES3 Digital Audio | Defines RTP carriage of AES3-formatted audio, preserving the AES3 status channel. Used where AES3 metadata (validity bits, user bits, channel status) must be preserved across the IP network. | Paywalled |
| ST 2110-40 | Ancillary Data | Defines RTP carriage of SMPTE ST 291 ancillary data packets — timecode (VITC, LTC), closed captions (CEA-608, CEA-708), AFD, SCTE-104, teletext, and other VANC/HANC content. | Paywalled |
| ST 2059-1 | Generation and Alignment of Interface Signals to PTP | Defines the mapping between PTP timestamps and media timing epochs — how PTP time aligns to video frame boundaries and audio sample clocks. The bridge between IEEE 1588 time and broadcast media timing. | Paywalled |
| ST 2059-2 | SMPTE Profile for IEEE 1588 | Defines the SMPTE-specific PTP profile for broadcast: domain 127, message rates, transport settings, and grandmaster requirements. This is the standard that tells you how to configure PTP for a broadcast facility. | Paywalled |
| ST 2022-5 | Forward Error Correction | Defines FEC (Forward Error Correction) using Pro-MPEG CoP#3 for IP video transport — adds redundant repair packets to allow receivers to reconstruct lost packets without retransmission. Less common than ST 2022-7 in modern deployments. | Paywalled |
| ST 2022-6 | Transport of High Bitrate Media Signals | Defines encapsulation of complete SDI bitstreams (including blanking intervals) over IP using RTP. The "SDI over IP" standard used in the transition period. Not equivalent to essence-based ST 2110 — it carries the full SDI signal including blanking. | Paywalled |
| ST 2022-7 | Seamless Protection Switching | Defines dual-path hitless redundancy for IP media streams. Senders transmit identical RTP streams on two independent network paths; receivers reconstruct the stream from whichever packets arrive first, discarding duplicates. Zero-glitch path failure protection. | Paywalled |

---

## IETF RFCs

All IETF RFCs are **free** at [rfc-editor.org](https://www.rfc-editor.org). Search by RFC number or title. These are the actual normative documents — not summaries.

| RFC | Title | Description | Link |
|-----|-------|-------------|------|
| RFC 768 | UDP | User Datagram Protocol — the transport layer below RTP. Connectionless, no retransmission. All ST 2110 media flows use UDP. | [rfc-editor.org/rfc/rfc768](https://www.rfc-editor.org/rfc/rfc768) |
| RFC 3550 | RTP | Real-time Transport Protocol. Defines the packet format used by all ST 2110 media streams — sequence numbers, timestamps, SSRC identifiers, RTCP companion protocol. | [rfc-editor.org/rfc/rfc3550](https://www.rfc-editor.org/rfc/rfc3550) |
| RFC 4175 | RTP Payload for Uncompressed Video | The packet format for uncompressed video referenced by ST 2110-20. Defines how scanlines are segmented into RTP packets, including the header extension fields for line number and offset. | [rfc-editor.org/rfc/rfc4175](https://www.rfc-editor.org/rfc/rfc4175) |
| RFC 4566 | SDP: Session Description Protocol | Defines the text format used in SDP files — the mechanism by which ST 2110 senders describe their streams to receivers. Every ST 2110 stream has an SDP file. | [rfc-editor.org/rfc/rfc4566](https://www.rfc-editor.org/rfc/rfc4566) |
| RFC 4570 | SDP Source Filters | Extends SDP to specify multicast source filtering — used to signal the source IP address in ST 2110 SDP files for Source-Specific Multicast (SSM). | [rfc-editor.org/rfc/rfc4570](https://www.rfc-editor.org/rfc/rfc4570) |
| RFC 7273 | RTP Clock Source Signalling | Defines SDP attributes for signalling PTP as the clock source for RTP streams — essential for ST 2110 receiver clock recovery and multi-stream synchronisation. | [rfc-editor.org/rfc/rfc7273](https://www.rfc-editor.org/rfc/rfc7273) |
| RFC 7104 | Duplication Grouping Semantics in SDP | Defines SDP grouping attributes for stream duplication — used with ST 2022-7 to signal that two streams are redundant copies of the same content. | [rfc-editor.org/rfc/rfc7104](https://www.rfc-editor.org/rfc/rfc7104) |
| RFC 8331 | RTP Payload for SMPTE ST 291-1 | Defines how ST 291 ancillary data packets are carried in RTP, referenced by ST 2110-40. | [rfc-editor.org/rfc/rfc8331](https://www.rfc-editor.org/rfc/rfc8331) |
| RFC 8866 | SDP: Session Description Protocol (revised) | Updated version of RFC 4566. Preferred reference for new implementations; RFC 4566 is obsoleted by this document. | [rfc-editor.org/rfc/rfc8866](https://www.rfc-editor.org/rfc/rfc8866) |
| RFC 9134 | RTP Payload Format for JPEG XS | Defines the RTP packetisation of JPEG XS compressed video, referenced by ST 2110-22. | [rfc-editor.org/rfc/rfc9134](https://www.rfc-editor.org/rfc/rfc9134) |
| RFC 3376 | IGMPv3 | Internet Group Management Protocol version 3 — the protocol hosts use to join multicast groups. IGMPv3 supports Source-Specific Multicast (SSM), which is required for ST 2110. | [rfc-editor.org/rfc/rfc3376](https://www.rfc-editor.org/rfc/rfc3376) |
| RFC 4607 | Source-Specific Multicast | Defines SSM operation — multicast where receivers subscribe to traffic from a specific source address (S,G) rather than any source in a group. Required for ST 2110 multicast. | [rfc-editor.org/rfc/rfc4607](https://www.rfc-editor.org/rfc/rfc4607) |

---

## IEEE Standards

| Standard | Title | Description | Access |
|----------|-------|-------------|--------|
| IEEE 1588-2019 | PTP (Precision Time Protocol) | Defines the complete PTP protocol — message formats, clock hierarchy, best master clock algorithm, transparent clock operation, and boundary clock operation. The timing foundation of all ST 2110 systems. | Paywalled ($173). Available via IEEE Xplore. |
| IEEE 802.3 | Ethernet | The complete Ethernet standard covering all physical layer variants (1GbE, 10GbE, 25GbE, 40GbE, 100GbE, 400GbE) and the MAC layer. ST 2110 runs on any IEEE 802.3 physical layer. | Paywalled. Specific sections **free** via [IEEE Get Program](https://ieeexplore.ieee.org/browse/standards/get-program/page) for selected standards. |
| IEEE 802.1Q | VLANs and Bridging | Defines VLAN tagging, VLAN-aware bridging, and 802.1p priority bits (used for QoS marking at Layer 2). Used in ST 2110 facilities to segregate traffic types. | Paywalled. |
| IEEE 802.1AS | Timing and Synchronisation (gPTP) | Defines the generalised PTP profile used in AVB/TSN networks. Less common in broadcast than IEEE 1588-2019 with the SMPTE 2059 profile, but relevant in hybrid IT/broadcast environments. | Paywalled. |

---

## AES Standards

| Standard | Title | Description | Access |
|----------|-------|-------------|--------|
| AES67-2018 | High-performance Audio-over-IP Interoperability | Defines the IP audio transport layer for professional audio: RTP over UDP, PTP clock distribution (IEEE 1588), SDP session description, and DSCP marking. ST 2110-30 is built on AES67. | Paywalled (~$85). A **free review copy** (watermarked) was previously available at [aes.org](https://www.aes.org) — check the standards page. |
| AES3-2009 | Serial Transmission Format for Two-channel Audio | The fundamental AES digital audio standard: two-channel balanced digital audio at 48 kHz (or other rates), using XLR connectors. Referenced by ST 2110-31 for AES3-over-IP transport. | Paywalled. |

---

## AMWA NMOS Specifications

All AMWA NMOS specifications are **free** on GitHub at [github.com/AMWA-TV](https://github.com/AMWA-TV). Rendered documentation is at [specs.amwa.tv](https://specs.amwa.tv).

| Specification | Title | Description | Link |
|---------------|-------|-------------|------|
| IS-04 v1.3 | Discovery and Registration | REST API for devices to register their senders, receivers, and flows with a registry, and for clients to query what is available on the network. Replaces manual SDP distribution. | [specs.amwa.tv/is-04](https://specs.amwa.tv/is-04/) |
| IS-05 v1.1 | Connection Management | REST API for making, breaking, and querying connections between senders and receivers. The network routing control layer — equivalent to sending crosspoint commands to an SDI router. | [specs.amwa.tv/is-05](https://specs.amwa.tv/is-05/) |
| IS-06 v1.0 | Network Control | REST API for querying and controlling the underlying IP network — creating multicast subscriptions, querying network topology, managing bandwidth. Requires IS-06-capable network infrastructure. | [specs.amwa.tv/is-06](https://specs.amwa.tv/is-06/) |
| IS-07 v1.0 | Event and Tally | Pub/sub mechanism for distributing tally state, GPI/GPO events, and other Boolean or string state between networked devices. The NMOS replacement for physical tally wiring. | [specs.amwa.tv/is-07](https://specs.amwa.tv/is-07/) |
| IS-08 v1.0 | Audio Channel Mapping | REST API for controlling audio channel routing within an NMOS device — which input channels are routed to which output channels within a device. | [specs.amwa.tv/is-08](https://specs.amwa.tv/is-08/) |
| IS-09 v1.0 | System Parameters | REST API for distributing system-wide configuration parameters to all devices — PTP domain number, PTP grandmaster address, NMOS registry address. Simplifies large-scale device configuration. | [specs.amwa.tv/is-09](https://specs.amwa.tv/is-09/) |
| IS-12 v1.0 | Control Protocol | WebSocket-based bidirectional control protocol for device control (NC-01/MS-05 control framework). Enables monitoring and control of device-level parameters beyond routing. | [specs.amwa.tv/is-12](https://specs.amwa.tv/is-12/) |
| BCP-002-01 | Natural Grouping of NMOS Resources | Best Current Practice for grouping related NMOS senders/receivers (e.g., video + audio + ANC from the same source) using tags and group membership. | [specs.amwa.tv/bcp-002-01](https://specs.amwa.tv/bcp-002-01/) |
| BCP-003-01 | Secure Communication in NMOS APIs | Best Current Practice for HTTPS and authentication in NMOS deployments. | [specs.amwa.tv/bcp-003-01](https://specs.amwa.tv/bcp-003-01/) |
| BCP-004-01 | Receiver Capabilities | Best Current Practice for signalling what formats and parameters a receiver can accept, allowing connection management systems to make informed routing decisions. | [specs.amwa.tv/bcp-004-01](https://specs.amwa.tv/bcp-004-01/) |
| MS-05 | NMOS Control Framework | The device control data model underlying IS-12. Defines device class hierarchy, property types, and method invocation. | [specs.amwa.tv/ms-05-02](https://specs.amwa.tv/ms-05-02/) |

---

## VSF Technical Recommendations

All VSF Technical Recommendations are **free** at [vsf.tv/documents](https://vsf.tv/documents/).

| Document | Title | Description | Link |
|----------|-------|-------------|------|
| TR-03 | Transport of Uncompressed Elementary Stream Media Over IP | Defines IP transport of uncompressed video and audio using RTP. The VSF recommendation that became the basis for SMPTE ST 2110. Historically significant as the precursor specification. | [vsf.tv/documents](https://vsf.tv/documents/) |
| TR-04 | Transport of Elementary AES3 over IP Networks | Defines IP transport of AES3 audio, complementing AES67. | [vsf.tv/documents](https://vsf.tv/documents/) |
| TR-07 | Timing and Synchronisation | Guidance on PTP deployment for broadcast: boundary clock placement, BMCA configuration, holdover requirements, and network topology considerations. Practical supplement to SMPTE ST 2059. | [vsf.tv/documents](https://vsf.tv/documents/) |
| TR-08 | JPEG XS Mezzanine Encoding | Profiles for JPEG XS at broadcast mezzanine quality levels. Defines the compression ratios and quality levels appropriate for production use. | [vsf.tv/documents](https://vsf.tv/documents/) |
| TR-10-1 | NMOS With JPEG XS | Defines how NMOS IS-04/IS-05 are used with JPEG XS compressed flows — SDP attributes, flow format signalling, and receiver capability constraints. | [vsf.tv/documents](https://vsf.tv/documents/) |

---

## EBU Technical Documents

All EBU technical documents are **free** at [tech.ebu.ch](https://tech.ebu.ch/publications).

| Document | Title | Description | Link |
|----------|-------|-------------|------|
| EBU R 148 | Compound Document for ST 2110 Interoperability | Defines the EBU's interoperability requirements for ST 2110 deployments, used as a reference for procurement and testing in European public broadcasting. | [tech.ebu.ch/publications](https://tech.ebu.ch/publications) |
| EBU R 163 | Timing, Synchronisation and Clocking in IP-based Systems | EBU Recommendation on PTP deployment, synchronisation architecture, and clock quality requirements for IP media systems. Practical guidance on SPG replacement. | [tech.ebu.ch/publications](https://tech.ebu.ch/publications) |
| EBU Tech 3371 | AES-67 Audio over IP for EBU Applications | EBU's application guidelines for AES67 and ST 2110-30 audio in broadcast facilities. Covers channel counts, packet times, PTP profiles, and latency requirements. | [tech.ebu.ch/publications](https://tech.ebu.ch/publications) |
| EBU Tech 3399 | ST 2110 — Practical Guide for Synchronisation | Detailed technical guide covering PTP grandmaster selection, boundary clock design, holdover, and synchronisation monitoring in ST 2110 facilities. | [tech.ebu.ch/publications](https://tech.ebu.ch/publications) |

---

## JT-NM (Joint Task Force on Networked Media)

JT-NM is a collaboration between EBU, SMPTE, VSF, and AMWA producing interoperability profiles and test procedures. Documents are **free** at [jt-nm.org](https://jt-nm.org).

| Document | Title | Description |
|----------|-------|-------------|
| JT-NM TR-1001-1 | ST 2110 System Profile | The primary interoperability profile for ST 2110 systems, defining which optional features are required for interoperability. The baseline for JT-NM Tested certification. |
| JT-NM Tested | Interoperability Testing Programme | Annual event testing ST 2110 equipment from multiple vendors against JT-NM TR-1001-1. Published results list which devices passed which tests. Results are publicly available at [jt-nm.org](https://jt-nm.org). |

---

## Where to Buy Paywalled Standards

| Source | What They Sell | Notes |
|--------|----------------|-------|
| [standards.smpte.org](https://standards.smpte.org) | All SMPTE standards | SMPTE members receive 25–50% discount. The SMPTE Digital Library subscription provides access to all standards. |
| [ieeexplore.ieee.org](https://ieeexplore.ieee.org) | All IEEE standards | IEEE membership provides subscription access. IEEE Get Program offers some standards free. |
| [aes.org/publications/standards](https://www.aes.org/publications/standards/) | All AES standards | AES membership required for discount. |

The most cost-effective approach for a facility deploying ST 2110 is a SMPTE Digital Library subscription, which provides access to the entire ST 2110-xx series. Individual standards are worth purchasing for the specific standards most relevant to your implementation work.
