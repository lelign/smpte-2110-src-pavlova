---
title: Traffic Shaping (ST 2110-21)
description: How ST 2110-21 defines packet pacing rules for uncompressed video senders, why burst behavior matters for switch buffer sizing, and what Narrow versus Wide sender types mean in practice.
---

SDI has one timing characteristic that broadcast engineers take completely for granted: it is constant rate. A 3G-SDI signal delivers bits at exactly 2.97 Gbps, every moment of every second. There are no gaps, no bursts, no variation. The receiving device just reads the bitstream as it arrives.

IP does not work this way. IP sends **packets** — discrete chunks of data — and there is nothing in the basic IP protocol that says when those packets must arrive. A sender is free to transmit all the packets for a video frame the instant the frame is ready, then go silent until the next frame. From an average bandwidth perspective, nothing is wrong. From a switch buffer perspective, this is a serious problem.

ST 2110-21 exists to fix that problem.

## The Burst Problem

Consider a single 1080i59.94 uncompressed video stream formatted as ST 2110-20. The average bitrate is roughly **1.485 Gbps**. That sounds well within the capacity of a 10GbE link.

But look at what happens if the sender transmits all the packets for one video line the moment that line is complete — what the standard calls "line-rate" behavior. The active video region of a 1080i frame contains 1080 lines. At 59.94 fields per second, a sender has about 16.7 ms per frame. The active video occupies a fraction of that. If the sender bursts each line's packets at 10GbE line rate, then goes idle until the next line, the instantaneous rate during the burst is **10 Gbps** — even though the average is 1.5 Gbps.

If you have 6 such senders arriving at the same switch port simultaneously, and their burst timing happens to align, the switch sees a 60 Gbps burst on a 10GbE port. Packets get dropped. Video is corrupted. This is not a theoretical concern — it is a real failure mode in early IP video installations.

ST 2110-21 defines rules for how senders must pace their packets to prevent this.

## Sender Types

ST 2110-21 defines three sender classifications. Each has a different pacing model:

### Narrow (Type N)

A **Narrow** sender spaces its packets nearly evenly across the entire frame period. Rather than transmitting all packets for a line in a burst, it holds them and releases them at a metered rate calculated from the total number of RTP packets per frame and the frame duration.

The analogy to SDI is direct: a Narrow sender behaves like an SDI signal. The bit rate is nearly constant. Downstream network equipment sees a smooth, predictable flow. Switch buffers barely need to absorb any burst at all.

The trade-off is implementation complexity. The sender needs precise scheduling hardware to release packets at sub-millisecond intervals, spread evenly across the 16.7 ms (or 20 ms, or 33 ms) frame period. Achieving this in software is difficult; most Narrow senders use hardware-assisted packet scheduling, either in dedicated chips or in modern SmartNICs.

### Narrow Linear (Type NL)

**Narrow Linear** is a variant of Narrow designed for streams that have a gapped structure — typically interlaced formats where the sender is only transmitting during the active video period of each field, not during the vertical blanking interval.

Type NL constrains pacing within the active video window rather than across the full frame period. The result is slightly less smooth than Type N overall, but still tightly regulated within the active transmission window. For compliance purposes, NL is a sub-type of Narrow — both use the same `2110TPN` designation in SDP, distinguished by the specific parameter values.

### Wide (Type W)

A **Wide** sender transmits packets at a higher instantaneous rate, with bursts that can be significantly more concentrated than Narrow. The standard does not permit unlimited bursting — there is still a maximum burst size — but Wide senders can produce bursts that are substantially larger than Narrow equivalents.

The bucket analogy: Narrow is pouring water slowly and steadily into a drain. Wide is tipping the bucket. The total volume of water is the same; how fast it arrives at the drain is very different.

Wide senders are easier to build. Converting an SDI signal to IP in real time, under time pressure, is much simpler if you can burst the packets out quickly rather than spacing them at precise intervals. This is why **SDI-to-IP gateways are frequently Wide senders** — the conversion happens rapidly at line boundaries, and metering the output precisely requires additional buffering and scheduling that adds latency and complexity.

## The Cmax Parameter

ST 2110-21 defines a parameter called **Cmax** — the maximum committed burst size, measured in packets. Cmax describes the worst-case instantaneous burst a sender will produce.

Narrow senders have a small Cmax (typically 4–32 packets). Wide senders can have Cmax values of several hundred packets or more, depending on the format. The Cmax value is not declared in the SDP but is implied by the sender type and can be calculated from the format parameters.

Network engineers use Cmax to size switch buffers. A switch needs enough buffer depth to absorb the worst-case burst from the senders it serves without dropping packets. Narrow senders require small buffers. Wide senders require proportionally larger buffers.

## The VRX Buffer Model

On the receiver side, ST 2110-21 defines the **VRX buffer model** — a specification for the de-jitter buffer a compliant receiver must maintain.

VRX (Virtual Receiver Transfer) defines the maximum amount of timing variation a receiver must tolerate without dropping packets. The buffer size a receiver needs scales with the sender type: a receiver accepting a Narrow sender needs a smaller VRX buffer than one accepting a Wide sender.

This matters for latency. A Narrow sender's tight packet spacing means the receiver can use a smaller de-jitter buffer, which means lower end-to-end latency. Wide senders require larger buffers to absorb their bursts, adding latency. For live production where glass-to-glass latency is measured carefully, sender type is a contributing factor.

## Declaring Sender Type in SDP

The sender type is declared in the SDP using the `TP` parameter within the `fmtp` line for the video format:

```
a=fmtp:96 sampling=YCbCr-4:2:2; width=1920; height=1080; \
         interlace; exactframerate=30000/1001; depth=10; \
         TCS=SDR; colorimetry=BT709; PM=2110GPM; \
         TP=2110TPN; SSN=ST2110-20:2017;
```

The `TP` field takes one of three values:

| Value | Sender type |
|-------|-------------|
| `2110TPN` | Narrow (or Narrow Linear) |
| `2110TPNL` | Narrow Linear (explicitly declared) |
| `2110TPW` | Wide |

A receiver uses this value to configure its VRX buffer appropriately before the stream starts. A network engineer reads it to understand what kind of traffic profile to expect from a given sender.

## Network Design Implications

The distinction between Narrow and Wide senders has direct consequences for how you design and provision the network.

**Switch buffer depth** — Wide senders require switches with deeper packet buffers. Enterprise-class switches often have shallow buffers optimized for TCP workloads, where TCP's own congestion control prevents sustained bursting. UDP video traffic has no such self-regulation. A switch with 4 MB of shared buffer may be adequate for an all-Narrow network and completely inadequate for a Wide sender environment.

**QoS and scheduling** — On networks with mixed sender types, QoS policies need to protect Narrow senders from being impacted by Wide-sender bursts competing for the same uplink capacity. Without careful QoS configuration, a burst from a Wide sender can introduce queuing delay for Narrow-sender packets, causing receivers to see timing variation they are not configured to tolerate.

**Oversubscription tolerance** — Narrow senders allow a given degree of oversubscription (multiple streams sharing an uplink at less than their sum capacity) to be sustained more predictably, because the traffic profile is smooth. Wide senders dramatically reduce the safe oversubscription ratio because bursts can coincide.

**Average bandwidth is identical** — This is worth stating explicitly: the average bitrate of a 1080i59.94 stream is the same whether the sender is Narrow or Wide. If you are calculating link utilization based on average bandwidth, both sender types look identical. The difference shows up only in instantaneous burst analysis and switch buffer sizing.

## What You Will See in the Field

Most **purpose-built ST 2110 devices** — dedicated IP cameras, multiviewers, production switchers — implement Narrow or Narrow Linear senders. Manufacturers building from the ground up for IP have hardware scheduling support and choose Narrow to be good network citizens.

Most **SDI-to-IP conversion gateways** are Wide senders. The real-time conversion constraint means they emit packets at line-rate bursts as each SDI line is converted. Some newer gateways have added Narrow output support, but you should verify rather than assume.

When building or auditing a facility network, the first thing to establish is the sender types of every device in the signal path. A mixed environment — some Narrow, some Wide — is perfectly workable if the network is designed for it from the start. Discovering a Wide sender on a network provisioned only for Narrow is a common source of intermittent packet loss that is difficult to diagnose without traffic analysis.

## Related Topics

- **[SDP](/new-in-ip/sdp/)** — Where the `TP` parameter lives and how to read a 2110-20 SDP
- **[Network Architecture](/new-in-ip/network-architecture/)** — Switch selection and buffer sizing for ST 2110 networks
- **[What is ST 2110?](/guides/what-is-st2110/)** — Overview of the full standard suite
