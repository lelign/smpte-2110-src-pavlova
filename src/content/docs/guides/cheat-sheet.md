---
title: SDI vs IP Cheat Sheet
description: One-page reference mapping every SDI broadcast concept to its SMPTE ST 2110 equivalent.
---

The complete SDI-to-IP translation table. Print this, bookmark it, tape it to the rack.

## Signal & Transport

| SDI | ST 2110 / IP | Notes |
|-----|-------------|-------|
| BNC cable | RJ45 / SFP+ fiber (10/25/100GbE) | One Ethernet link carries many flows |
| SDI signal | ST 2110-20 RTP stream | Each essence is a separate multicast flow |
| Embedded audio | ST 2110-30 (separate stream) | Audio is independently routable |
| VANC/HANC ancillary | ST 2110-40 (separate stream) | Captions, timecode, AFD as own flow |
| Black burst / tri-level sync | PTP Grandmaster (ST 2059) | Packet-based timing replaces analog sync |
| Genlock | PTP lock | Devices lock to PTP, not to an analog ref |
| SDI router / crosspoint | Network switches + IGMP joins | "Routing" = joining a multicast group |
| DA (distribution amp) | Multicast replication | Infinite fan-out, zero signal degradation |
| Reclocking | Not needed | Packet-based — no analog signal to reclock |
| Frame sync | PTP re-stamper | Aligns non-PTP sources to house timing |
| Embedder / de-embedder | Not needed | Essences are born separate in 2110 |

## Signal Formats

| SDI Format | Speed | ST 2110 Wire Rate (10-bit 4:2:2) |
|-----------|-------|----------------------------------|
| SD-SDI (259M) | 270 Mbps | ~270 Mbps |
| HD-SDI (292M) | 1.485 Gbps | ~1.5 Gbps |
| 3G-SDI (424M) | 2.97 Gbps | ~2.7 Gbps |
| 12G-SDI (2082) | 11.88 Gbps | ~10.7 Gbps |
| Quad-link SDI | 4 × 3G/12G | Single flow on 25/100GbE |

## Audio

| SDI / Broadcast | ST 2110 / IP |
|----------------|-------------|
| AES3 (AES/EBU) | ST 2110-30 (PCM) or ST 2110-31 (transparent AES3) |
| MADI (64 channels) | ST 2110-30 (no channel limit) |
| Dante / AES67 | ST 2110-30 **is** AES67 |
| Audio router | Same network switches — audio is just another multicast |
| Embedder / de-embedder | Not needed |

## Monitoring

| SDI | ST 2110 / IP |
|-----|-------------|
| Waveform monitor | IP media analyzer (Phabrix Qx, PRISM, etc.) |
| Vectorscope | Same analyzers — vectorscope is a display mode |
| Eye pattern | SFP diagnostics / BER monitoring |
| CRC / EDH errors | Packet loss / RTP sequence discontinuity |

## Control

| SDI | ST 2110 / IP |
|-----|-------------|
| SW-P-08 / Probel | NMOS IS-05 (REST API) |
| Router control panel | NMOS broadcast controller UI |
| Tally system | NMOS IS-07 or vendor APIs |
| GPI / GPO | MQTT / IS-07 / REST webhooks |

## Terminology Translation

| Broadcast Says | IT/IP Says |
|----------------|-----------|
| Crosspoint (take) | Multicast join (IGMP join) |
| Route / switch a signal | Join / leave a multicast group |
| Genlock | PTP lock |
| Sync generator | PTP Grandmaster |
| DA | Multicast replication / IGMP snooping |
| Patch (a signal) | Connect (IS-05 API call) |
| Cable | Link |
| Router | Switch fabric (leaf-spine) |
| Signal format | SDP parameters / media type |
| Clean switch | SDP negotiation / receiver capabilities |
| Tie line | VLAN trunk / inter-facility link |
| Bulk routing / salvo | IS-05 bulk API call |

## Concepts with NO SDI Equivalent

These are genuinely new — no amount of SDI experience prepares you:

| Concept | What It Is | Why It Matters |
|---------|-----------|---------------|
| **SDP file** | Text file describing a stream's parameters | The "label on the cable" — receivers need it to decode |
| **Multicast group** | An IP address that receivers subscribe to | Replaces physical cable routing |
| **IGMP** | Protocol for receivers to request/release streams | Without it, all traffic floods everywhere |
| **PTP domain** | Separate timing universe (0-127) | Isolates production timing from other systems |
| **NMOS IS-04** | Device discovery and registration | How you know what's on the network |
| **NMOS IS-05** | Connection management API | How you "patch" sources to destinations |
| **Traffic shaping** | How senders pace their packets (Narrow/Wide) | Affects network buffer sizing |
| **Leaf-spine topology** | Network architecture for non-blocking switching | Replaces monolithic SDI router |
| **Bandwidth planning** | Calculating capacity per link | SDI is fixed; IP is shared and must be planned |
| **ST 2022-7** | Dual-path hitless redundancy | Packet-level failover — better than SDI backup paths |
