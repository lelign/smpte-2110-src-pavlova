---
title: Signal & Transport
description: How SDI cables, signal levels, and transport conventions map to their ST 2110 IP equivalents.
---

SDI bundles every essence onto a single coaxial cable at a fixed bitrate — the cable is the signal path. In ST 2110, that physical transport is replaced by UDP/IP multicast flows on standard Ethernet, with each essence (video, audio, ancillary data) carried as a separate RTP stream. This page maps the familiar SDI transport concepts — cable types, bitrates, signal levels, sync references — to their IP equivalents.

## The Fundamental Shift

| SDI Concept | ST 2110 Equivalent |
|---|---|
| One coax cable = one signal | One Ethernet link carries hundreds of flows |
| Fixed bitrate, always on | Variable packet rate, only when data exists |
| Point-to-point (source → destination) | Multicast (one source, many subscribers) |
| Signal presence = routing confirmation | NMOS IS-04/IS-05 registration and connection management |
| Cable pull = signal loss | Flow unsubscription or switch path change |

The key mental model shift: in SDI you route cables. In ST 2110 you route flows. The network is the router.

---

## Physical Connectors and Cables

### SDI → Ethernet Physical Layer

| SDI Physical | Use Case | IP Physical Equivalent | Notes |
|---|---|---|---|
| BNC + RG-6 coax | SD, HD, 3G-SDI | RJ45 Cat6A | 10GBASE-T, up to 100 m |
| BNC + Belden 1694A | HD, 3G-SDI (long runs) | LC duplex fiber (SFP+) | 10GbE or 25GbE |
| BNC + 1855A | 6G, 12G-SDI | LC duplex fiber (QSFP28) | 100GbE spine links |
| DIN 1.0/2.3 | Space-constrained HD | SFP28 cage | 25GbE per port |
| Multi-pin (LEMO) | Camera, field | SMPTE 304M hybrid fiber | Active fiber optical cable |

### Fiber Types in IP Broadcast

| Fiber Type | Standard | Max Distance | Typical Use |
|---|---|---|---|
| OM3 multimode | 10GBASE-SR | 300 m | Within a machine room |
| OM4 multimode | 10GBASE-SR | 400 m | Within a building |
| OS2 single-mode | 10GBASE-LR | 10 km | Between buildings |
| OS2 single-mode | 100GBASE-ER4 | 40 km | Campus/WAN links |

SDI coax (Belden 1694A at HD-SDI): practical limit ~100 m before requiring a DA or equalizer. Fiber removes the distance constraint entirely — a 10GbE SFP+ LC link runs 10 km without amplification.

---

## SDI Signal Standards → ST 2110 Equivalents

### Bitrate Comparison

| SDI Standard | Signal | SDI Wire Rate | ST 2110-20 Payload Rate | Notes |
|---|---|---|---|---|
| SMPTE 259M | SD 525/625 | 270 Mbps | ~270 Mbps | Rarely deployed over IP |
| SMPTE 292M | HD 720p/1080i | 1.485 Gbps | ~1.0–1.5 Gbps | Most common legacy format |
| SMPTE 424M | 3G-SDI 1080p | 2.970 Gbps | ~3.0 Gbps | Level A and Level B variants |
| SMPTE 2081 | 6G-SDI 2160p/30 | 5.94 Gbps | ~5.94 Gbps | Fits on a single 10GbE link |
| SMPTE 2082 | 12G-SDI 2160p/60 | 11.88 Gbps | ~11.88 Gbps | Requires 25GbE link minimum |

ST 2110-20 wire rates are higher than the equivalent SDI rate because IP adds UDP/RTP/IP header overhead and the uncompressed video payload is structured differently from the SDI serial stream. A 1080i59.94 signal at 1.485 Gbps SDI becomes approximately 1.49 Gbps of IP payload, plus ~5% protocol overhead on the wire.

### UHD/4K Transport

SDI handles 4K in two ways: quad-link (4× 3G-SDI cables) or single 12G-SDI. ST 2110 handles it as a single ST 2110-20 flow at the appropriate resolution and frame rate, or as a multi-link arrangement using ST 2022-7 seamless protection switching across two network paths.

| 4K Format | SDI Approach | ST 2110 Approach |
|---|---|---|
| 3840×2160/29.97 | 4× 3G-SDI (quad-link) or 6G-SDI | Single ST 2110-20 flow (~5.94 Gbps) |
| 3840×2160/59.94 | Single 12G-SDI or 4× 3G | Single ST 2110-20 flow (~11.88 Gbps) |
| 4096×2160/59.94 | Quad 12G-SDI | Single ST 2110-20 flow (~12.7 Gbps) |

A single 25GbE port can carry one 4K/60 video flow. 100GbE is used for aggregation and spine links.

---

## Essence Separation: Embedded vs Discrete

This is one of the biggest conceptual differences. SDI is a composite serial stream — video, audio, and ancillary data are all multiplexed together on a single serial bitstream. ST 2110 separates them by design.

| SDI Essence | ST 2110 Stream | Standard | Rationale for Separation |
|---|---|---|---|
| Video | Uncompressed video RTP | ST 2110-20 | Independent routing, monitoring, redundancy |
| Embedded audio (groups 1–4) | PCM audio RTP | ST 2110-30 | Audio can be replaced/re-routed independently |
| VANC (Vertical Ancillary Data) | Ancillary data RTP | ST 2110-40 | Captions, metadata can be processed separately |
| HANC (Horizontal Ancillary Data) | Ancillary data RTP | ST 2110-40 | Includes AES3 in HANC if present |

**Why separation matters:** In SDI, to replace the audio on a signal you need a de-embedder, audio router, and re-embedder — three devices. In ST 2110, you subscribe a different audio flow to your destination. No hardware change, no re-embedding. The same logic applies to captions: extract the ST 2110-40 stream, process it, and send it to a different destination independently of the video.

---

## Embedders and De-Embedders

| SDI Device | ST 2110 Equivalent | Notes |
|---|---|---|
| Audio embedder | Not needed | Audio is a separate flow; receive both flows at destination |
| Audio de-embedder | Not needed | Subscribe directly to the ST 2110-30 flow |
| VANC embedder | Not needed | ST 2110-40 carries VANC as a separate flow |
| VANC de-embedder | Not needed | Subscribe to ST 2110-40 directly |
| Re-embedder | Not needed | Final output device assembles essences from flows |

At the SDI output (e.g., a monitor wall processor or a playout server with SDI outputs), the device receives the separate ST 2110 flows and assembles them internally. The embedder/de-embedder as a standalone product disappears.

---

## Distribution Amplifiers and Multicast

| SDI Concept | ST 2110 Equivalent |
|---|---|
| Distribution Amplifier (DA) | IP multicast replication |
| DA output count | Multicast subscription count (no practical limit) |
| DA gain adjustment | Not applicable — digital |
| Passive DA for monitoring | IGMP join on monitoring port |
| Reclocking DA | Not needed — see below |

**Why reclocking is not needed:** SDI is an analog-derived serial signal. Cable runs introduce jitter, and DAs with reclockers regenerate a clean clock. IP packets carry no embedded clock — they carry an RTP timestamp derived from PTP. The receiving device recovers timing from the PTP grandmaster, not from the incoming bit stream. There is no "jitter" on a packet — there is only packet delay variation (PDV), which the receiver's playout buffer absorbs.

---

## Frame Sync and Timing

| SDI Device | ST 2110 Equivalent |
|---|---|
| Frame synchronizer | PTP re-stamping at ingress |
| House sync / black burst | PTP grandmaster (ST 2059) |
| Genlock | PTP lock |
| TRS (Timing Reference Signal) | RTP timestamp from PTP epoch |
| SDI signal delay (cable) | Network latency (switches) |

When an SDI source (a camera, a VTR) enters an ST 2110 facility, it typically passes through a gateway device. That gateway converts the SDI signal to ST 2110 and re-stamps the RTP timestamps to align with the PTP grandmaster. This is the functional equivalent of a frame sync: the signal enters asynchronous and exits synchronous.

See the [Timing & Sync](/mapping/timing) page for full PTP architecture detail.

---

## Signal Integrity Monitoring

| SDI Monitoring | ST 2110 Monitoring |
|---|---|
| Eye pattern (scope) | Packet loss rate |
| EDH (Error Detection and Handling) | RTP sequence number gaps |
| CRC errors | IP checksum errors |
| Cable equalisation | Not applicable |
| Signal level (mV) | Not applicable |
| Jitter measurement | Packet delay variation (PDV) |
| SDI signal present | Flow active (NMOS, multicast join) |
| Waveform monitor | Software-based video analyser (IP probe) |
| Vectorscope | Software-based (IP probe) |

SDI signal integrity is electrical — you look at the eye pattern. IP signal integrity is statistical — you look at packet loss and sequence number gaps. A 10GbE link either works or it doesn't; partial degradation (equivalent to an SDI cable going bad) doesn't exist in the same way. What you watch instead: packet loss events, which are binary and catastrophic, and PDV, which affects playout buffer sizing.

Key monitoring tools in IP broadcast: PRTG, Meinberg Network Time Server, specialist IP probes (Qligent Vision, TAG Multiviewer), and NMOS IS-09 for system parameters.

---

## Bandwidth Summary by Format

| Format | SDI Wire Rate | Approx. ST 2110 Wire Rate | Ethernet Port Required |
|---|---|---|---|
| 720p50 | 1.485 Gbps | ~1.0 Gbps | 10GbE |
| 720p59.94 | 1.485 Gbps | ~1.1 Gbps | 10GbE |
| 1080i25 (50 fields) | 1.485 Gbps | ~1.3 Gbps | 10GbE |
| 1080i29.97 (59.94 fields) | 1.485 Gbps | ~1.56 Gbps | 10GbE |
| 1080p25 | 1.485 Gbps | ~1.3 Gbps | 10GbE |
| 1080p50 | 2.970 Gbps | ~2.6 Gbps | 10GbE |
| 1080p59.94 | 2.970 Gbps | ~3.1 Gbps | 10GbE |
| 2160p25 | 5.94 Gbps (6G-SDI) | ~5.2 Gbps | 10GbE |
| 2160p29.97 | 5.94 Gbps (6G-SDI) | ~6.2 Gbps | 10GbE |
| 2160p50 | 11.88 Gbps (12G-SDI) | ~10.4 Gbps | 25GbE |
| 2160p59.94 | 11.88 Gbps (12G-SDI) | ~12.4 Gbps | 25GbE |

ST 2110 wire rates include approximately 5% overhead for RTP/UDP/IP headers and inter-packet gaps. The figures above are for uncompressed video (ST 2110-20) only. Audio (ST 2110-30) adds under 10 Mbps; ancillary data (ST 2110-40) is negligible.

---

## Cable Distance Reference

| Medium | SDI Limit | 10GbE Limit | 25GbE Limit | 100GbE Limit |
|---|---|---|---|---|
| Cat6A UTP | N/A | 100 m (10GBASE-T) | Not rated | Not rated |
| OM3 multimode fiber | N/A | 300 m | 70 m | 100 m |
| OM4 multimode fiber | N/A | 400 m | 100 m | 150 m |
| OS2 single-mode fiber | N/A | 10 km | 10 km | 40 km |
| Belden 1694A coax | ~100 m (HD-SDI) | N/A | N/A | N/A |
| Belden 1855A coax | ~50 m (12G-SDI) | N/A | N/A | N/A |

For machine room deployments, Cat6A is common for short patch runs. For inter-rack, OM4 multimode. For campus links, OS2 single-mode. The economics shift significantly: a 100 m Cat6A cable is a few dollars; a 100 m OM4 fiber run is still inexpensive. Running SDI coax at equivalent distances requires cable of consistent quality throughout — a single bad connector introduces reflections that can drop the whole signal.
