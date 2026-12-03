---
title: Audio
description: How AES3, MADI, and SDI-embedded audio map to ST 2110-30 and ST 2110-31 IP audio streams.
---

Broadcast audio exists in several forms — AES/EBU digital audio (AES3), multi-channel MADI, and audio embedded within SDI signals. ST 2110 handles all of these: ST 2110-30 carries PCM audio (based on the AES67 standard) and ST 2110-31 transports AES3 transparently. This page covers how each audio format maps across, including channel counts, sample rates, latency expectations, and how the concept of audio groups translates into separate IP flows.

## Format Mapping Overview

| Legacy Audio Format | ST 2110 Equivalent | Standard | Notes |
|---|---|---|---|
| AES3 (PCM stereo) | RTP PCM audio | ST 2110-30 | Decoded to PCM, then packetised |
| AES3 (Dolby E, AC-3, non-PCM) | Transparent AES3 | ST 2110-31 | Bitstream preserved intact |
| MADI (AES10) | Multiple ST 2110-30 flows | ST 2110-30 | Up to 64 ch → multiple flows |
| SDI embedded audio | ST 2110-30 flow(s) | ST 2110-30 | De-embedded at gateway |
| Dante (PCM network audio) | AES67 → ST 2110-30 | ST 2110-30 | Requires AES67 mode on Dante device |
| RAVENNA | ST 2110-30 | ST 2110-30 | AES67-compliant, maps directly |
| Analogue (via A/D converter) | ST 2110-30 | ST 2110-30 | A/D at the gateway |

---

## ST 2110-30 vs ST 2110-31: Which to Use

This is one of the first decisions in an audio IP workflow.

| Condition | Use ST 2110-30 | Use ST 2110-31 |
|---|---|---|
| Audio type | Linear PCM | Dolby E, Dolby AC-3, DTS, or other non-PCM bitstreams |
| Processing required | Yes — mixing, routing, level adjustment | No — bitstream must be preserved byte-for-byte |
| Source format | AES3 PCM, MADI, analogue | AES3 carrying encoded audio |
| Channel manipulation | Yes (panning, upmixing, downmixing) | No (pass-through only) |
| Compatibility requirement | Any AES67-compliant device | Dolby-licensed decode chain |

**The rule:** If you can process the audio (mix it, adjust levels, manipulate channels), use ST 2110-30. If the AES3 bitstream must arrive at the decoder intact — typically because it carries Dolby E between a server and an encoder — use ST 2110-31.

ST 2110-31 wraps the entire AES3 frame, including the sub-frame structure, preambles, and validity bits, inside an RTP packet. The receiving device sees an identical AES3 signal. If a Dolby E decoder is downstream, it must receive ST 2110-31, not -30.

---

## AES3 (AES/EBU) Mapping

AES3 carries one stereo pair (2 channels) per XLR or BNC connection. In SDI and MADI workflows, multiple AES3 pairs are aggregated. ST 2110 maps each stereo pair to channels within an ST 2110-30 flow, or groups multiple pairs into a single multi-channel flow.

| AES3 Configuration | SDI Equivalent | ST 2110-30 Flow | Channel Count |
|---|---|---|---|
| Single stereo pair | SDI audio group 1, pairs 1–2 | One flow, 2 channels | 2 |
| Four stereo pairs | SDI audio groups 1–4 (8 ch) | One flow, 8 channels | 8 |
| Eight stereo pairs | 2× HD-SDI with 8 groups | One flow, 16 channels, or two flows | 16 |
| 32 stereo pairs | MADI (64 ch) | Multiple flows | 64 |

A single ST 2110-30 flow can carry flexible channel counts — stereo, 8 channels, 16 channels, or more depending on the implementation. Common configurations are 2 (stereo), 8 (matching a MADI group), or 16 channels per flow. Implementations vary — some devices use one stereo flow per pair, matching the AES3 model. Others group all channels into one flow. The SDP (Session Description Protocol) offer defines the channel count; receivers must match it.

---

## SDI Embedded Audio

HD-SDI carries up to 16 channels of audio: 4 audio groups, each containing 2 stereo pairs (4 channels). 3G-SDI Level B doubles this to 32 channels across 8 groups.

| SDI Embedded Audio | Group/Pair Location | ST 2110-30 Equivalent |
|---|---|---|
| Channels 1–2 | Group 1, Pair 1 | Channels 1–2 in flow |
| Channels 3–4 | Group 1, Pair 2 | Channels 3–4 in flow |
| Channels 5–6 | Group 2, Pair 1 | Channels 5–6 in flow |
| Channels 7–8 | Group 2, Pair 2 | Channels 7–8 in flow |
| Channels 9–16 | Groups 3–4 | Channels 9–16 in flow |
| Channels 17–32 | Groups 5–8 (3G-SDI Level B only) | Second flow or channels 17–32 |

At the SDI-to-IP gateway, the embedded audio is de-embedded from the SDI HANC data space and packetised as one or more ST 2110-30 flows. The gateway publishes these flows alongside the ST 2110-20 video flow. There is no separate de-embedder hardware required in the IP domain — the gateway handles it.

**Embedder/de-embedder in ST 2110:** Not needed as standalone devices. The concept goes away. Destinations that need SDI output (monitors, legacy equipment) receive the ST 2110-20 and ST 2110-30 flows, and re-embed the audio internally before driving the SDI output.

---

## MADI (AES10)

MADI carries 64 channels at 48 kHz on a single coaxial or optical connection. It is widely used for audio routing between studios, OB trucks, and stagebox connections. ST 2110 has no equivalent single-stream format — MADI maps to multiple ST 2110-30 flows.

| MADI | ST 2110-30 |
|---|---|
| 64 channels, one MADI connection | Multiple flows (e.g., 8× 8-channel flows) |
| Up to 56 ch at 96 kHz (MADI high-speed) | Flows at 96 kHz sample rate |
| BNC coaxial or TOSLINK optical | Ethernet (copper or fiber) |
| Point-to-point | Multicast (one-to-many) |
| 125 Mbps (MADI wire rate) | ~73.7 Mbps for 64ch at 48kHz/24bit |

The grouping of MADI channels into ST 2110-30 flows is a system design choice. Common approaches: one stereo flow per pair (32 flows), one 8-channel flow per MADI group (8 flows), or one 64-channel flow. Most implementations use 8-channel flows as a practical balance.

---

## Dante and AES67 Relationship

Dante is a proprietary audio-over-IP protocol from Audinate. AES67 is the open standard for high-performance audio-over-IP. ST 2110-30 is AES67 with specific SMPTE constraints applied.

| Layer | Format | Relationship |
|---|---|---|
| Application | Dante | Proprietary discovery, routing, sync |
| Transport | AES67 | Open standard; Dante devices can expose an AES67 mode |
| SMPTE profile | ST 2110-30 | AES67 + specific PTP domain, packet times, and SDP requirements |

A Dante device with AES67 mode enabled will join the facility's PTP domain and can send/receive audio flows compatible with ST 2110-30. However, Dante's native mode uses its own sync domain and multicast discovery — these are not interoperable with ST 2110 without enabling AES67 mode explicitly on each Dante device.

**Key constraint:** Dante AES67 mode supports only the 1 ms packet time. ST 2110-30 allows 125 μs. If your facility uses 125 μs for low-latency audio, Dante devices in AES67 mode cannot participate in those flows.

RAVENNA (by ALC NetworX) is natively AES67-compliant and maps directly to ST 2110-30 with no mode-switching required.

---

## Sample Rates and Bit Depth

| Parameter | Standard Value | Optional | Notes |
|---|---|---|---|
| Sample rate | 48 kHz | 96 kHz | 48 kHz is the broadcast standard |
| Bit depth | 24-bit | 16-bit | 24-bit is the professional default |
| Encoding | L24 (linear 24-bit) | L16 | Defined in IETF RFC 3190 |
| Channels per flow | 1–8 (typical) | Up to implementation limit | SDP defines channel count |

96 kHz is supported by ST 2110-30 and used in high-end audio post and music production environments. Most broadcast facilities operate at 48 kHz/24-bit exclusively. Mixing sample rates on the same network is possible but requires careful receiver-side clock management.

---

## Packet Time Options

Packet time defines how many audio samples are grouped into each RTP packet. This is a latency vs overhead trade-off.

| Packet Time | Samples per Packet (48 kHz) | Audio Latency Added | Packet Rate (stereo) | Overhead Approx. |
|---|---|---|---|---|
| 1 ms | 48 samples | 1 ms | 1,000 pkt/s | ~4% |
| 125 μs | 6 samples | 125 μs | 8,000 pkt/s | ~30% |
| 250 μs | 12 samples | 250 μs | 4,000 pkt/s | ~15% |
| 4 ms | 192 samples | 4 ms | 250 pkt/s | ~1% |

**1 ms** is the AES67 default and the most widely supported. It gives predictable latency and manageable packet rates.

**125 μs** is used for IFB, talkback, and confidence monitoring where latency is critical. The packet rate is 8× higher — a 64-channel 125 μs setup generates ~512,000 packets per second, which is significant for switch forwarding tables. Not all switches handle this efficiently.

**4 ms** is sometimes used for archive or non-real-time paths where latency is irrelevant and bandwidth efficiency matters.

ST 2110-30 mandates support for 1 ms. 125 μs support is optional per the standard but common in real deployments.

---

## Channel Ordering Convention

SMPTE ST 2110-30 follows the channel order defined in ST 2110-30 Annex B, which references the SMPTE channel assignment for multi-channel audio.

| Channel Number | Assignment (Common Use) |
|---|---|
| 1 | Left |
| 2 | Right |
| 3 | Centre |
| 4 | LFE (Low Frequency Effects) |
| 5 | Left Surround |
| 6 | Right Surround |
| 7–8 | Left/Right Back Surround (7.1) |

For stereo-only flows, channels 1 and 2 are left and right respectively. The SDP `a=channel-order` attribute declares the channel assignment; receivers must honour it.

This replaces the SDI convention of audio groups and pairs — instead of "group 1, pair 2 = channels 3–4," the ST 2110-30 SDP explicitly maps channel positions. More verbose to configure, but unambiguous.

---

## Audio Bandwidth vs Video

Audio bandwidth on an IP network is almost negligible compared to video. This is useful context when planning network capacity.

| Signal | Format | Approximate Bandwidth |
|---|---|---|
| Stereo audio | ST 2110-30, 48kHz/24bit, 1ms | ~2.3 Mbps |
| 8-channel audio | ST 2110-30, 48kHz/24bit, 1ms | ~9.2 Mbps |
| 16-channel audio | ST 2110-30, 48kHz/24bit, 1ms | ~18.4 Mbps |
| 64-channel audio | ST 2110-30, 48kHz/24bit, 1ms | ~73 Mbps |
| HD video (1080i59.94) | ST 2110-20 uncompressed | ~1.49 Gbps |
| 4K video (2160p59.94) | ST 2110-20 uncompressed | ~24 Gbps |

A 64-channel audio facility needs less than 100 Mbps for all audio. One 1080i video flow needs 1.5 Gbps. Audio is never the bottleneck on a properly designed IP network. Size your network for video, and audio comes along for free.

---

## Audio Routing: SDI vs IP

| SDI Audio Routing | ST 2110 Equivalent |
|---|---|
| Dedicated audio router (e.g., Lawo, Neve) | Same Ethernet switches (multicast) |
| Router crosspoint | IGMP join/leave + NMOS IS-05 connection |
| Audio breakaway | Subscribe video and audio flows independently |
| Mix-minus via router | Software mix engine receiving IP flows |
| IFB patching | Low-latency ST 2110-30 (125 μs) or Dante |

The same network switch fabric carries video and audio. There is no separate audio router. The "crosspoint" is a multicast subscription — a receiver joins a multicast group to receive an audio flow, and leaves to stop. NMOS IS-05 provides the control layer that makes this look like routing to an operator.

Audio breakaway — routing video from one source and audio from another — is trivially simple in ST 2110: subscribe the video flow from source A and the audio flow from source B. In SDI, this requires de-embedding, routing, and re-embedding at the router output.
