---
title: Monitoring & Test
description: How SDI waveform monitors, vectorscopes, and test signal generators map to IP stream analyzers and software tools.
---

In an SDI facility, monitoring is tactile — probe a BNC with a waveform monitor and you see the signal. In ST 2110, the signal is UDP packets on a switch port, invisible to traditional broadcast test equipment. This page covers how the monitoring workflow changes: what replaces the waveform monitor, how to capture and decode ST 2110 streams, what software and hardware analyzers are available, and how to generate and verify test signals in an IP environment.

## Core Concept Mapping

| SDI Concept | IP / ST 2110 Equivalent | Notes |
|---|---|---|
| Waveform monitor | IP media analyzer (hardware) | Phabrix Qx/QxL, Telestream PRISM, Leader LV5600 |
| Vectorscope | Display mode within IP analyzer | Same hardware, different analysis view |
| Eye pattern / jitter analyzer | SFP DOM diagnostics, FEC counters, BER monitoring | Physical layer analysis moves to optics/transceiver metrics |
| CRC error detection (EDH/EAV) | RTP sequence number gaps, packet loss counters | Sequence discontinuity = packet loss = CRC-equivalent error |
| SDI test pattern generator | RTP stream generator | FFmpeg (software), Phabrix Qx (hardware), Tektronix SPG9000 |
| Audio loudness meter | IP analyzer with decoded audio path | Same physical analyzer, decoding the ST 2110-30 AES67 stream |
| Signal presence indicator | Stream presence / IGMP membership check | Requires active monitoring subscription |
| Frame sync / SPG | PTP grandmaster clock | Timing reference moves from black burst/tri-level to PTP (IEEE 1588) |
| Distribution of test signals | Multicast RTP stream | Inject once, any device can subscribe |

## The Two Monitoring Domains

This is the most important conceptual shift in IP monitoring. SDI has one monitoring domain: the signal. If the picture is good and EDH is clean, the signal is good. In ST 2110, you have two separate monitoring domains that must both be healthy for the system to work.

**Media-layer monitoring** answers: Is the decoded video/audio correct? Is luma in range? Is the colour correct? Is audio in phase? This is what waveform monitors and vectorscopes have always done. The difference is that the signal must first be decoded from RTP/UDP before it can be analysed. IP media analyzers perform this decoding internally.

**Network-layer monitoring** answers: Are packets arriving? Are any packets lost? Are they arriving in sequence? Is PTP locked and stable? Is the sender's timing compliant with ST 2110-21? This domain has no SDI equivalent. It requires entirely new tools and skills.

A signal can look perfect at the media layer while having intermittent packet loss at the network layer — problems that will cause occasional glitches but be invisible to a waveform monitor looking at the decoded output. Both layers must be monitored.

## IP Media Analyzers

These replace the waveform monitor and vectorscope. They receive ST 2110 streams over a network interface, decode the RTP payload, and present conventional waveform/vectorscope/parade/histogram displays alongside IP-specific metrics.

| Product | Manufacturer | Form Factor | Key Capabilities |
|---|---|---|---|
| Phabrix Qx | Phabrix | 1RU hardware | Full ST 2110-20/30/40, PTP analysis, ST 2110-21 timing, eye diagrams via SFP |
| Phabrix QxL | Phabrix | 1RU hardware | As Qx with higher throughput and additional IP monitoring capacity |
| Telestream PRISM | Telestream | 1RU hardware | ST 2110 analysis, PTP monitoring, loudness, HDR waveforms |
| Leader LV5600 | Leader | 1RU hardware | ST 2110-20/30, PTP, HDR, closed captions |
| Tektronix SPG9000 | Tektronix | 1RU hardware | Primarily a generator/sync reference but includes IP signal monitoring |
| Embrionix / Riedel probes | Riedel | Software / virtual | Stream capture and analysis, integrates with broader monitoring platforms |

**Cost comparison:** SDI waveform monitors range from approximately $5,000 (entry-level, e.g. Hamlet or Leader) to $30,000 (high-end Tektronix WFM8300). IP media analyzers with full ST 2110 capabilities typically start at $10,000 and reach $50,000 or more for fully-featured units with high port counts. IP monitoring infrastructure is generally more expensive than its SDI equivalent, partly because the tools are newer and partly because the monitoring scope is broader.

## Physical Layer: Eye Patterns vs. SFP Diagnostics

In SDI, eye pattern analysis (using an SDI serial analyser or the eye mode on a waveform monitor) reveals cable equalisation quality, jitter, and signal amplitude. These metrics determine whether an SDI signal will pass cleanly through a given cable run.

In ST 2110, the physical layer is optical fibre or copper Ethernet. Physical layer health is assessed differently:

**SFP Digital Optical Monitoring (DOM):** Modern SFP+ and QSFP transceivers expose real-time optical power levels, temperature, voltage, and bias current via the I2C management interface. Network switches surface these values via SNMP, switch CLI, or streaming telemetry. Rx optical power that falls below the transceiver's receiver sensitivity specification will cause bit errors.

**Forward Error Correction (FEC):** 25GbE and 100GbE links typically run FEC (RS-FEC or BASE-R FEC). FEC corrects bit errors introduced by marginal optical links. The FEC counters on switch ports indicate whether the physical layer is struggling — a high FEC correction rate is a warning that the link is close to failure even if no errors are yet visible at the IP layer.

**Bit Error Rate (BER):** Network equipment reports pre-FEC and post-FEC BER. Post-FEC BER should be zero in normal operation. Any non-zero post-FEC BER indicates a physical layer fault.

| SDI Physical Layer Metric | IP Physical Layer Equivalent |
|---|---|
| Eye amplitude | Rx optical power (SFP DOM) |
| Eye opening / jitter | FEC correction rate |
| EDH error count | Post-FEC BER, RTP packet loss counter |
| Cable return loss | SFP DOM Tx/Rx power delta |

## Packet Loss: The IP Equivalent of CRC Errors

SDI uses EDH (Error Detection and Handling) packets embedded in vertical ancillary space, or CRC values embedded in the SAV/EAV sequences. A CRC mismatch indicates a corrupted line.

In ST 2110, each RTP packet carries a sequence number. A receiver expecting sequence number N that instead receives N+2 knows that packet N+1 was lost. This is the primary error detection mechanism at the IP layer. The receiver increments a packet loss counter. Any non-zero packet loss counter on an ST 2110 receiver indicates a network problem requiring investigation.

RTP sequence number monitoring is exposed by:
- IP media analyzers (Phabrix Qx, Telestream PRISM)
- Software packet capture (Wireshark with ST 2110 dissectors)
- Device-level statistics via SNMP or REST API on ST 2110 receivers

## PTP Monitoring

In SDI, sync reference (black burst or tri-level sync) is distributed from a sync pulse generator (SPG). Monitoring involves checking whether devices are locked to reference and whether reference is present.

In ST 2110, PTP (IEEE 1588-2008 / SMPTE ST 2059-2) replaces the SPG. PTP monitoring is a critical operational task. Key metrics:

| PTP Metric | What It Indicates | Typical Threshold |
|---|---|---|
| Offset-from-master | How far the local clock differs from the grandmaster | < 1 µs for broadcast (ST 2059-2 requires ±1 µs) |
| Mean path delay | Network propagation delay between device and grandmaster | Should be stable; jitter indicates network congestion |
| Grandmaster identity | Which device is acting as PTP grandmaster | Alert if grandmaster changes unexpectedly |
| Lock status | Whether the device has achieved PTP lock | Unlocked devices will have timing errors in transmitted streams |
| BMCA outcome | Best Master Clock Algorithm result | Indicates which clock won the election and why |

PTP monitoring tools include:
- **Meinberg LANTIME / M4000:** Dedicated PTP grandmaster with built-in monitoring
- **Telestream PRISM:** PTP offset and path delay display integrated with stream analysis
- **Phabrix Qx:** PTP lock status and grandmaster tracking
- **ptpd / linuxptp:** Open-source PTP implementations with monitoring output on Linux systems
- **Network switch PTP monitoring:** Many broadcast-grade switches (Arista, Cisco Nexus) expose per-port PTP statistics

## ST 2110-21 Compliance Monitoring

SMPTE ST 2110-21 defines the network traffic shaping requirements for ST 2110-20 video senders. It specifies two sender models:

- **Narrow (N):** Packets are spaced evenly across the frame period. Maximum burst is tightly constrained.
- **Wide (W):** Packets may burst more aggressively at the start of each frame period. Requires more buffering at the receiver.

Senders must declare their model in the SDP. Receivers must be able to handle the declared model. A sender that violates its declared timing model will cause buffer overflow or underflow at receivers, resulting in packet loss or freeze even when no network congestion exists.

ST 2110-21 compliance monitoring is available in:
- Phabrix Qx/QxL (dedicated ST 2110-21 timing analysis display)
- Telestream PRISM (timing histogram display)
- Some network probes and software capture tools

## Test Signal Generation

| SDI Approach | IP / ST 2110 Equivalent |
|---|---|
| Hardware SPG (e.g. Tektronix SPG9000) | Hardware RTP stream generator (same SPG9000 has IP outputs) |
| Software pattern generator (rarely used in SDI) | FFmpeg with RTP output |
| Plug-in generator card in router or DA | Software-defined stream injected to switch |

**FFmpeg** is the most accessible ST 2110 test stream generator. A command such as:

```
ffmpeg -re -f lavfi -i testsrc=size=1920x1080:rate=25 \
  -c:v rawvideo -pix_fmt yuv422p10le \
  -f rtp "rtp://239.100.0.1:5004?localaddr=192.168.10.10&ttl=64"
```

generates a raw YCbCr 4:2:2 10-bit test stream as RTP multicast. This is useful for basic connectivity testing but does not produce a standards-compliant ST 2110-20 stream (correct RTP payload format per RFC 4175, correct ST 2110-21 timing, and correct SDP are all required for interoperability with real equipment).

For a compliant ST 2110-20 test stream, hardware generators from Phabrix, Telestream, or Tektronix are more appropriate.

## Network Monitoring Tools

These tools operate at the packet and flow level — below the media layer. They are essential for diagnosing network problems that affect ST 2110 streams.

| Tool | Purpose | Notes |
|---|---|---|
| Wireshark | Packet capture and protocol decode | ST 2110 dissectors decode RTP payload headers, show sequence numbers, timestamps |
| tcpdump | Lightweight packet capture | Useful on Linux-based ST 2110 devices for in-situ capture |
| SNMP | Switch port statistics (counters, errors, optical power) | Poll switch ports for packet counters, error rates, SFP DOM values |
| Streaming telemetry (gNMI/gRPC) | Real-time switch metrics | Modern alternative to SNMP; lower latency, push-based |
| iperf3 | Network throughput testing | Verify available bandwidth on a path before deploying streams |
| Network probe appliances | Passive multicast stream monitoring at line rate | Riedel, Nevion, and specialist vendors offer 1/10/25GbE probes |

**Wireshark ST 2110 workflow:** Connect a monitoring port (SPAN/mirror port on the switch) to a laptop running Wireshark. Capture on the monitoring interface. Apply the filter `rtp` to isolate RTP traffic. Right-click a stream and select "Follow RTP Stream" or use Telephony > RTP > RTP Streams to see per-stream statistics including packet loss, jitter, and sequence number gaps.

## NMOS Monitoring

NMOS IS-04 provides a registry of all devices, nodes, senders, and receivers in the facility. Monitoring IS-04 registry health is a facility-level operational task.

| NMOS Monitoring Task | What to Check |
|---|---|
| IS-04 registry availability | Registry must be reachable; devices register on startup and refresh periodically |
| Node heartbeat | Nodes send periodic heartbeats to the registry; a missing heartbeat indicates a device problem |
| Sender/receiver state | IS-05 connection state for each sender and receiver — active, staged, or disconnected |
| Resource count | Unexpected drop in registered resources indicates devices that have gone offline |

NMOS monitoring dashboards are provided by NMOS controller applications (e.g. Sony NMOS Controller, Grass Valley Orbit, or open-source implementations such as nmos-js). Some facilities integrate IS-04 registry data into broader IT monitoring platforms (Grafana, Prometheus) via custom exporters.

## Summary

| Monitoring Task | SDI Approach | ST 2110 Approach |
|---|---|---|
| Picture quality | Waveform monitor, vectorscope | IP media analyzer (Phabrix Qx, PRISM, LV5600) |
| Audio quality | Loudness meter, phase scope | IP analyzer with decoded audio path |
| Physical layer | Eye pattern, jitter analysis | SFP DOM, FEC counters, BER |
| Error detection | EDH/CRC monitoring | RTP sequence number / packet loss counters |
| Sync / timing | SPG lock indicator | PTP offset-from-master, grandmaster status |
| Sender compliance | N/A | ST 2110-21 timing model verification |
| Network health | N/A | SNMP/telemetry, Wireshark, network probes |
| Device inventory | Physical patching records | NMOS IS-04 registry |
| Test signal injection | Hardware SPG | Hardware or software RTP stream generator |

The key operational change: SDI monitoring is largely single-domain (the signal is either good or bad). ST 2110 monitoring requires simultaneous awareness of the media layer and the network layer. Neither domain alone is sufficient. Invest in both IP media analyzers and network monitoring infrastructure before commissioning an ST 2110 facility.
