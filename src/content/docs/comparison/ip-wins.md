---
title: Where IP Wins
description: An honest assessment of areas where ST 2110 genuinely outperforms SDI — scalability, essence routing, remote production, hitless redundancy, and software-defined workflows.
---

The case for ST 2110 is strongest at scale and where flexibility matters most. These are not aspirational claims — they reflect what the technology actually delivers in deployed systems today. Each advantage below addresses a concrete limitation of SDI that becomes acute at a certain scale or use case.

---

## 1. Scalability Beyond 12G-SDI

**The SDI ceiling:** 12G-SDI is the practical limit of single-link SDI for uncompressed 4K. Beyond that, 8K requires quad-link 12G (four cables, four router ports, four switch ports, synchronised routing). A 256×256 quad-link router for 8K carries only 64 effective signal paths and consumes 1024 physical ports.

**IP advantage:** Ethernet scales independently of signal format. A 25GbE port carries one uncompressed 4K/60 stream (approximately 11.88 Gb/s payload + overhead). A 100GbE port carries four such streams, or dozens of HD streams, or hundreds of audio-only flows. Moving to 400GbE per port is a switch upgrade, not a facility redesign. UHD-2 (8K) is a single flow on a 100GbE port.

Practical example: A 2160p/60 10-bit 4:2:2 stream runs at approximately 11.88 Gb/s. On 100GbE, you can route eight such streams per physical port. On SDI, 4K/60 requires four bonded 12G links with synchronised switching — four physical connections per signal path.

---

## 2. Flexible Any-to-Any Routing

**The SDI ceiling:** An SDI router is a fixed crosspoint matrix: M inputs × N outputs. A 256×256 router has 256 inputs and 256 outputs. It cannot be resized without hardware replacement. Adding a 257th input requires a larger frame, rewiring, and potentially recabling the entire room.

**IP advantage:** An IP network is an any-to-any fabric by nature. Adding a source or destination means connecting a device to a switch port and registering it with NMOS. No crosspoint matrix is involved. A leaf-spine network with 48-port switches scales to thousands of endpoints by adding leaf switches. The same physical infrastructure that carries video also carries audio, ancillary data, control, and management traffic.

Practical example: Growing from 128 to 192 endpoints in an SDI facility requires purchasing a larger router frame. In an IP facility it requires adding leaf switches and patching cables — the existing infrastructure remains unchanged.

---

## 3. Essence Separation

**The SDI ceiling:** SDI carries video, audio (embedded in HANC/VANC), and ancillary data (timecode, closed captions, AFD, SCTE-104 triggers) as a single multiplexed stream. Routing audio independently of video requires a de-embedder, a separate audio router, and a re-embedder. A 64-input audio follow system requires 64 de-embedders. This is significant hardware, rack space, power, and cost.

**IP advantage:** ST 2110 treats video (ST 2110-20), audio (ST 2110-30/31), and ancillary data (ST 2110-40) as separate RTP streams from the outset. Each stream has its own multicast address and can be routed independently. Route the video from Camera 1 to Output A, but route the audio from Camera 2 to the same output — no de-embedder or re-embedder needed.

Practical example: In a multilingual production, different audio mixes (English commentary, French commentary, clean feed) are separate ST 2110-30 flows. Any receiver can subscribe to any mix without any additional hardware.

---

## 4. Remote and REMI Production Over WAN

**The SDI ceiling:** SDI is a point-to-point physical layer technology. Extending it beyond a building requires fibre transmission equipment, CWDM/DWDM multiplexers, and a dedicated dark fibre or managed circuit. For international remote production, this is expensive and requires significant lead time. At 12G-SDI rates, even short-distance WAN transport is economically challenging.

**IP advantage:** Compressed IP video (ST 2110-22 with JPEG XS, or SMPTE ST 2022-6 for legacy SDI over IP) can traverse managed WAN networks. JPEG XS at 200 Mb/s for a 1080p/50 contribution feed fits comfortably within a 1 Gb/s managed Ethernet circuit that also carries audio, intercom (SIP), and control. Multiple cameras and returns can share a single 10 Gb/s WAN connection.

Practical example: REMI (Remote Integration Model) productions regularly use JPEG XS over 10GbE WAN connections to move camera feeds from a venue to a remote production hub hundreds or thousands of kilometres away, reducing on-site crew from 40 to 8 while maintaining live production quality.

---

## 5. Hitless Redundancy (ST 2022-7)

**The SDI ceiling:** SDI redundancy requires a protection switch (changeover unit) that monitors the primary signal and switches to a backup when it detects loss of signal or loss of lock. Even the fastest changeover switches take one to four fields to complete the switch, causing a visible glitch in the output. Testing redundancy requires deliberately killing the primary signal.

**IP advantage:** ST 2022-7 (Seamless Protection Switching) operates at the RTP packet level. The sender transmits identical packets on two independent network paths (Red and Blue, routed through separate switches and physical cables). The receiver buffers packets from both paths and reconstructs the stream using RTP sequence numbers. If an entire network path fails — switch, cable, or interface — the receiver continues using packets from the surviving path with zero dropped frames and zero visible glitch.

Redundancy operates continuously with no operator intervention. A path failure is logged and alarmed but produces no programme output disturbance.

Practical example: Pulling out a switch uplink cable on the Red network path during live programme output causes zero visible disturbance. The receiver generates an alarm, and the stream continues on the Blue path until the fault is cleared and the Red path recovers automatically.

---

## 6. Software-Defined Workflows

**The SDI ceiling:** SDI routing changes require either manual patch cord moves or commands sent to a router controller. Router salvos can switch multiple crosspoints simultaneously, but the crosspoint matrix itself is fixed silicon. Modifying a workflow — adding a path, changing a signal's destination, inserting processing — requires hardware changes or at minimum a pre-programmed router salvo.

**IP advantage:** NMOS IS-05 (Connection Management) exposes a REST API for every routing action. Changing a connection means sending an HTTP PUT request with a JSON body. This can be triggered by automation, by production control systems, by event schedulers, or by machine-learning-driven systems responding to real-time conditions. Connection changes take effect in milliseconds.

Practical example: A sports production system detects a referee call via a rules engine and automatically switches the replay server output to the on-air monitor — a routing action triggered by metadata, not by a human pressing a button.

---

## 7. Infinite Distribution Amplification (Multicast)

**The SDI ceiling:** Distributing one SDI signal to multiple destinations requires a distribution amplifier (DA). A 1×8 DA gives eight outputs. Distributing to 32 destinations requires four 1×8 DAs and four cable runs from the router output. DA farms are a significant part of any large SDI facility's equipment budget and rack space allocation.

**IP advantage:** IP multicast allows a single transmitted stream to be received by any number of receivers simultaneously. The sender transmits one copy of the stream. The network replicates it at the point where paths diverge — in switch hardware, at line rate, with no additional latency. A thousand receivers can subscribe to a single multicast group and all receive the stream without any additional hardware at the source.

There is no concept of a "multicast expansion limit" in the way that DA chain depth limits SDI.

Practical example: A standards conversion plant serving 300 destinations requires 300 SDI DA outputs (37-38 1×8 DAs) plus all associated cabling and rack space. In IP, it is a single multicast group with 300 subscribers and zero additional hardware.

---

## 8. Reduced Cabling

**The SDI ceiling:** SDI routing is inherently point-to-point. Each signal path is a dedicated cable. A 256-input SDI router has 256 individual coaxial cables entering it, plus 256 leaving it. A 1000-point SDI facility has thousands of individual coaxial runs. Cable management in large SDI facilities is a significant engineering challenge.

**IP advantage:** A single 100GbE fibre (duplex LC, approximately 3 mm cable diameter) carries dozens of simultaneous uncompressed HD or 4K streams. Structured cabling between facility areas is replaced by a small number of high-capacity fibre trunks. Leaf-spine architectures use relatively few inter-switch links, each carrying aggregate traffic for many signals.

Practical example: A 200-signal SDI tie-line between two facility wings requires 200 individual coaxial cables in a duct. At 10 mm per cable, that is 2 m of duct width. The equivalent IP fibre trunk might be 4 × 100GbE fibres — a handful of small-diameter fibres in a sub-25 mm bundle.

---

## 9. Compressed Transport (ST 2110-22 / JPEG XS)

**The SDI advantage this addresses:** SDI has no native compression option for full-bandwidth broadcast transport. HDMI 2.1 has DSC compression built in, but SDI is always uncompressed.

**IP advantage:** ST 2110-22 defines the carriage of JPEG XS compressed video over RTP. JPEG XS is a wavelet codec with extremely low latency (sub-frame, often less than one line) and visually lossless quality at ratios of 3:1 to 10:1. A 1080p/50 signal that requires 2.97 Gb/s uncompressed can be transported at 200–300 Mb/s at 10:1 compression, indistinguishable from uncompressed in production monitoring.

This enables a single 10GbE link to carry more than 30 HD streams simultaneously, and WAN transport at commercially available bandwidth rates.

Practical example: A REMI production in 2160p/60 using JPEG XS at 5:1 requires approximately 2.4 Gb/s, fitting within a single 10GbE WAN circuit along with audio, intercom, and control. Without compression, 4K/60 requires 11.88 Gb/s — requiring a much more expensive 100GbE WAN circuit.

---

## 10. IT Infrastructure Convergence

**The SDI ceiling:** Broadcast SDI infrastructure is entirely proprietary to the broadcast industry. Coaxial cable, SDI routers, sync pulse generators, DA farms, embedders, de-embedders — none of this has equivalents in IT. The R&D and manufacturing base is small, which keeps prices high and innovation cycles slow.

**IP advantage:** ST 2110 runs on commodity Ethernet switches, standard single-mode and multimode fibre, and industry-standard SFP/QSFP transceivers. A 100GbE switch suitable for ST 2110 costs a fraction of what a comparable-capacity SDI router costs, and the same hardware is manufactured in enormous volume for data centre use. CPU and FPGA processing of IP media streams shares a technology base with cloud computing and high-performance networking, bringing data centre–scale R&D investment to broadcast.

Practical example: A 48-port 25GbE switch with two 100GbE uplinks costs approximately the same as a mid-range 12G-SDI router with far fewer ports, and its port count, firmware, and monitoring capabilities are improving year-on-year driven by data centre demand.

---

## 11. Integrated Telemetry

**The SDI ceiling:** SDI monitoring requires dedicated hardware: waveform monitors, vectorscopes, multiviewers. These are expensive, finite in capacity, and provide no data outside the room where they are installed. An SDI router status screen shows crosspoint state; it does not show signal quality, bitrate trends, or historical fault data.

**IP advantage:** Every IP device exposes operational data via SNMP, gRPC, REST APIs, or streaming telemetry. Port counters, error rates, PTP lock state, queue depths, CPU load, fan speed, and temperature are all machine-readable and can be collected into time-series databases (Prometheus, InfluxDB) and visualised in dashboards (Grafana). Alerts can be generated before a fault occurs — a rising error rate or a PTP clock approaching its holdover limit are detectable and actionable before they affect programme output.

Network-wide visibility from a single management pane is a genuine operational advantage that SDI monitoring systems cannot match.

Practical example: A broadcast operations centre running Grafana dashboards over Prometheus can display real-time packet loss, PTP lock state for every clock in the facility, stream bitrate for every active flow, and queue utilisation for every switch port — updating every 15 seconds, with alerts routed to on-call engineers via PagerDuty.

---

## Summary

| Advantage | Practical Benefit |
|-----------|------------------|
| Scalability | 100GbE+ per port; UHD-2 is one stream, not four cables |
| Any-to-any routing | Add endpoints without router hardware changes |
| Essence separation | Independent audio/video routing without de-embedders |
| WAN transport | REMI production at commercially available bandwidth |
| Hitless redundancy | Zero-glitch path failover, automatic, continuous |
| Software-defined | REST API routing, millisecond reconfiguration |
| Multicast DA | Unlimited receivers, zero additional hardware |
| Reduced cabling | One 100GbE fibre replaces dozens of coaxial runs |
| Compressed transport | JPEG XS enables WAN at 10:1 with sub-frame latency |
| IT convergence | Commodity hardware, data centre–scale R&D |
| Integrated telemetry | Full operational visibility via standard monitoring tools |

These advantages are decisive in large-scale facilities, remote production operations, and any application requiring flexible, software-controlled routing at scale. At smaller scales — OB trucks, studios with fixed workflows, simple point-to-point applications — the overhead of IP infrastructure can outweigh these gains. See [Where SDI Is Simpler](/comparison/sdi-simpler) for an honest account of where SDI retains the advantage.
