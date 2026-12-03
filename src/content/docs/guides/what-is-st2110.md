---
title: What is SMPTE ST 2110?
description: A plain-language overview of the ST 2110 standard suite for broadcast engineers.
---

SMPTE ST 2110 is a suite of standards for transporting professional media (video, audio, and metadata) over IP networks. It replaces SDI as the transport layer in broadcast facilities.

## The Core Idea

SDI sends everything — video, audio, ancillary data — bundled together on one coaxial cable at a fixed bitrate.

ST 2110 **separates each essence into its own IP stream**. Video travels as one multicast flow. Each audio group is a separate flow. Ancillary data (captions, timecode) is yet another flow. All are synchronized using PTP (Precision Time Protocol) instead of genlock.

## The Standard Suite

ST 2110 is not one standard — it's a family:

| Standard | Covers | SDI Equivalent |
|----------|--------|----------------|
| **ST 2110-10** | System timing, PTP references | Genlock / black burst |
| **ST 2110-20** | Uncompressed video | The video portion of the SDI signal |
| **ST 2110-21** | Traffic shaping (how packets are paced) | No equivalent (SDI is constant rate) |
| **ST 2110-22** | Compressed video (JPEG XS, etc.) | No standard equivalent in SDI |
| **ST 2110-30** | PCM audio (based on AES67) | Embedded audio groups |
| **ST 2110-31** | AES3 transparent transport | AES/EBU digital audio |
| **ST 2110-40** | Ancillary data (captions, timecode, AFD) | VANC/HANC ancillary data |

## What Else You Need

ST 2110 doesn't work alone. A complete system also uses:

- **ST 2059** — PTP profile for broadcast (the timing layer)
- **ST 2022-7** — Seamless redundancy over dual network paths
- **NMOS IS-04/IS-05** — Device discovery and connection management (replaces router control protocols)
- **Standard Ethernet switches** — The physical network (10GbE, 25GbE, 100GbE)
- **IEEE 1588 PTP** — The underlying precision timing protocol

## Why the Transition?

SDI has served broadcast well for 30+ years. But it has limits:

- **Bandwidth ceiling** — 12G-SDI maxes out at one UHD stream. Higher resolutions and frame rates need multi-link bonding.
- **Rigid routing** — SDI routers are physical crosspoint matrices. Adding capacity means buying a bigger router.
- **No essence separation** — To route audio independently from video, you need de-embedders, audio routers, and re-embedders.
- **No remote production** — SDI is point-to-point over coax, limited to building distances.

ST 2110 addresses all of these by leveraging standard IP networking infrastructure. But it comes with new complexity — which is what this site helps you navigate.

## Next Steps

- **[SDI → IP Cheat Sheet](/guides/cheat-sheet/)** — One-page mapping of every SDI concept to its 2110 equivalent
- **[Signal & Transport](/mapping/signal-transport/)** — Deep dive into how signals map from SDI to IP
- **[New in IP](/new-in-ip/sdp/)** — Concepts that have no SDI equivalent
