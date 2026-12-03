---
title: PTP Timing
description: How Precision Time Protocol (IEEE 1588) replaces genlock in ST 2110, including grandmaster hierarchies, SMPTE ST 2059, and common timing pitfalls.
---

PTP (Precision Time Protocol, IEEE 1588) is the timing foundation of ST 2110. Every device in a 2110 facility synchronises its internal clock to a shared grandmaster, achieving sub-microsecond accuracy across the entire network. This is the mechanism that replaces black burst and tri-level sync.

Of all the new concepts in IP broadcast, PTP causes the most trouble for engineers coming from SDI. The hardware analogy is familiar — genlock — but the implementation is completely different. This page gives PTP the thorough treatment it deserves.

---

## The Problem: How Do You Synchronize Without a Wire?

In an SDI facility, synchronization is physical. You generate black burst or tri-level sync from a house sync generator, distribute it on dedicated cables to every piece of equipment, and each device locks its internal timing to the analog signal on that cable. The sync pulse is the timing reference. It is absolute, it is always present, and locking to it is simple.

An IP network has no equivalent. There is no dedicated sync wire. There is no signal to lock to. Packets flow through the network and arrive at irregular intervals due to switch queuing, varying path lengths, and network load. Simply reading a wall clock is inadequate — NTP (the standard network time protocol) achieves only millisecond accuracy, which is roughly 1,500 times too coarse for frame-accurate broadcast.

The solution is IEEE 1588 Precision Time Protocol. PTP distributes time as a protocol — packets carry timestamps, and devices use the round-trip timing of those packets to measure and compensate for network delay. Implemented correctly, PTP achieves sub-microsecond accuracy across a managed network, which is more than adequate for ST 2110.

---

## PTP vs NTP

Both are network time protocols. They solve different problems at different accuracy levels.

**NTP (Network Time Protocol)** — Designed for general IT systems. Synchronizes server clocks to within 1–100 milliseconds over the internet, or 1–10 ms on a local network. This is fine for log timestamps, certificate validation, and cron jobs. It is completely inadequate for frame-accurate video.

**PTP (Precision Time Protocol)** — Designed for industrial control, financial trading, and broadcast systems. Achieves sub-microsecond accuracy on a well-configured local network. Requires hardware timestamping support in switches and endpoint NICs for best results. This is what ST 2110 uses.

The accuracy difference is roughly four orders of magnitude. A 1080i59.94 frame is approximately 16.68 ms long. PTP needs to resolve timing to a fraction of a microsecond — about 16,000 times finer than one frame period.

Do not run NTP and PTP simultaneously on the same device interface without understanding the interaction. Some systems allow NTP as a fallback for coarse time (year/month/day) with PTP providing fine synchronization — this is acceptable. Letting NTP and PTP fight over the system clock is not.

---

## How PTP Measures Network Delay

PTP achieves its accuracy by measuring the actual delay through the network, not by assuming it is zero.

The process for a two-step hardware timestamp exchange:

1. The grandmaster sends a **Sync** message with a timestamp of when it was sent.
2. The slave records when the Sync arrived.
3. The grandmaster follows with a **Follow_Up** message containing the precise hardware timestamp of when the Sync was transmitted (hardware timestamping is more accurate than software).
4. The slave sends a **Delay_Req** message back to the grandmaster.
5. The grandmaster sends a **Delay_Resp** with the precise time it received the Delay_Req.
6. The slave now has four timestamps: T1 (Sync sent), T2 (Sync received), T3 (Delay_Req sent), T4 (Delay_Req received).

From these four timestamps, the slave calculates:
- Mean path delay = ((T2 - T1) + (T4 - T3)) / 2
- Offset from master = (T2 - T1) - mean path delay

The slave then adjusts its clock to correct the offset. This measurement repeats continuously.

The critical assumption is that the path delay is **symmetric** — that packets take the same time in both directions. If the path is asymmetric (packets take longer in one direction than the other), the calculated offset will be wrong. Asymmetric paths are a major source of PTP error in real facilities.

---

## PTP Architecture

A PTP network has a hierarchy of clock roles.

### Grandmaster Clock

The grandmaster is the authoritative time source for the entire facility. Its job is to provide accurate, stable time and continuously transmit PTP messages that all other devices synchronise to.

A grandmaster should be locked to an external time reference — almost always GPS. GPS provides Coordinated Universal Time (UTC), traceable to the International Bureau of Weights and Measures (BIPM) via the atomic clocks aboard the satellites. This gives the grandmaster absolute time that is consistent with every other GPS-locked facility in the world.

A grandmaster without GPS lock is still possible — it can use its own internal oscillator — but its time is not traceable to anything external. Over hours or days, it will drift. For facilities that exchange content with the outside world (satellite uplinks, IP contribution), GPS lock is essential.

Common grandmaster hardware includes dedicated PTP grandmaster appliances from Meinberg, Evertz, Microsemi (now Microchip), and Arista (which builds grandmaster capability into some switch lines).

### Boundary Clock

A boundary clock (BC) is a switch — or a device in a switch — that terminates PTP on the upstream side and acts as a PTP master on the downstream side. From the downstream devices' perspective, the boundary clock IS the grandmaster for their local segment.

Why does this matter? Without boundary clocks, every device in the facility is measuring timing through multiple switch hops. Each hop introduces variable queuing delay (latency jitter). A simple packet forwarding switch does not compensate for this delay; the PTP messages pass through with unpredictable timing, and every device that measures the delay sees a slightly different and constantly varying value.

A boundary clock terminates this uncertainty. It measures its offset from the upstream grandmaster accurately (compensating for its own upstream delay), then re-originates PTP messages to downstream devices as if it were a grandmaster at zero offset. Downstream devices only need to measure delay to the nearest switch, not through the entire chain.

**Boundary clock support in switches is the single most important hardware requirement for a well-performing ST 2110 network.** A network of commodity switches without boundary clock support will have timing jitter measured in microseconds to hundreds of microseconds — potentially enough to cause intermittent lip sync errors, audio clicks, or frame timing violations.

Not all managed switches support boundary clocks. Check the specification before purchasing. The capability is sometimes listed as "IEEE 1588v2 Boundary Clock" or "PTP BC." Transparent Clock (see below) is a lesser alternative that some switches support when full BC is not available.

### Transparent Clock

A transparent clock (TC) is an alternative to the boundary clock. Rather than terminating PTP and re-originating it, a TC simply passes PTP messages through while adding a **residence time correction** — it measures exactly how long the packet spent in the switch and adds that to a correction field in the PTP message. The endpoint device then uses this correction to get an accurate path delay measurement.

Transparent clocks are simpler to implement than boundary clocks and are found in more mid-range switch hardware. They are adequate for smaller facilities or simpler topologies. In large spine-leaf networks with many hops, boundary clocks perform better because they prevent timing uncertainty from accumulating across multiple switch stages.

### Ordinary Clock

An ordinary clock (OC) is the PTP term for an endpoint device — a camera, server, encoder, audio processor, or other piece of equipment that synchronises to PTP but does not re-originate it for others. In ST 2110, "ordinary clock" means "your equipment." The NIC in a server, the IP card in a camera — these are ordinary clocks.

The quality of ordinary clock implementation varies enormously between manufacturers and even between product generations. Hardware timestamping (where the NIC's own silicon captures timestamps rather than relying on the operating system) is significantly more accurate than software timestamping. For critical timing paths, verify that your endpoint NICs support hardware PTP timestamping.

---

## SMPTE ST 2059: The Broadcast PTP Profile

IEEE 1588 is a general-purpose standard used in many industries. SMPTE ST 2059-2 defines a specific profile for broadcast — a constrained set of parameters that all ST 2110 equipment must follow to interoperate.

The key ST 2059-2 parameters:

**Domain: 127**
PTP domains allow multiple independent PTP networks to coexist on the same physical network. The IEEE default domain is 0. SMPTE ST 2059-2 specifies domain 127. All ST 2110 equipment must be configured to use domain 127. If a device defaults to domain 0, it will not see the ST 2059 grandmaster, will not synchronise, and may attempt to elect itself as grandmaster.

**Message rates:**
- Sync messages: every 125 ms (8 per second)
- Announce messages: every 1 second
- Delay_Req messages: every 1 second (per slave)

**Transport:**
PTP messages are sent as UDP/IP multicast on the PTP primary multicast address `224.0.1.129`. All switches in the PTP domain must pass this address without blocking it.

**Epoch:**
ST 2059-1 defines the PTP epoch for broadcast — the point in time from which RTP timestamps count. The SMPTE epoch is 1970-01-01 00:00:00 TAI. This is the same as the POSIX/Unix epoch in UTC, adjusted for leap seconds.

---

## SMPTE ST 2059 and Video Frame Boundaries

ST 2059-1 does something specific that pure IEEE 1588 does not: it locks PTP epochs to video frame boundaries.

RTP timestamps in ST 2110-20 packets count in 90 kHz ticks from the SMPTE epoch. Because the epoch is defined precisely, and because PTP distributes that epoch to all devices, every device in the facility knows exactly which 90 kHz tick corresponds to which video frame boundary — for every standard frame rate.

This is what makes frame-accurate synchronisation possible across an IP network. A sender and receiver that are both PTP-locked to the same grandmaster will agree on the RTP timestamp for any given frame, regardless of which device generated it or where it is on the network.

---

## Best Master Clock Algorithm (BMCA)

What happens when you have two grandmaster-capable devices on the same PTP domain? PTP includes an automatic election algorithm called the Best Master Clock Algorithm (BMCA) that determines which device wins.

BMCA compares Announce messages from all visible clocks in priority order:

1. **Priority 1** — Configured manually. Lower value wins. Range 0–255.
2. **Priority 2** — Configured manually. Lower value wins. Range 0–255. Used as a tiebreaker within the same Priority 1 group.
3. **Clock class** — Indicates the quality and traceability of the time source. A GPS-locked clock advertises a low clock class (typically 6 for locked, 7 for holdover). A freerunning clock advertises class 135 or higher.
4. **Clock accuracy** — Advertised accuracy of the clock's time offset from UTC.
5. **Clock variance (offset scaled log variance)** — A measure of clock stability.
6. **Clock identity** — The EUI-64 hardware identifier. Used as the final tiebreaker if all other attributes are equal.

In practice, you set **Priority 1 to 128 on your GPS-locked grandmaster** and leave all other devices at the default (128 as well, but they will lose on clock class because they are not GPS-locked). This guarantees your grandmaster wins.

You must also disable PTP on devices that should never become grandmaster, or set their Priority 1 to a high value (e.g., 255). A misconfigured workstation or camera on domain 127 with Priority 1 = 128 and a clock class of 135 will not win against a GPS-locked grandmaster — but you should not leave this to chance. A device that successfully claims grandmaster and then provides poor timing will degrade the entire facility's synchronisation.

---

## The Timing Chain

From GPS to RTP timestamp:

```
GPS Satellites
    ↓ (atomic time via satellite signal)
Grandmaster Clock
    ↓ (PTP Announce/Sync messages, domain 127)
Switch Boundary Clocks (per switch tier)
    ↓ (PTP Announce/Sync messages)
Endpoint Devices (cameras, servers, etc.)
    ↓ (internal clock disciplined to PTP)
RTP Packet Timestamps
    ↓
Receiver reconstructs timing from RTP timestamps
```

Every stage introduces some residual error. The end-to-end goal in a well-designed ST 2110 facility is sub-microsecond offset-from-master at the endpoints. With hardware timestamping switches and a GPS-locked grandmaster, 100–200 nanoseconds is achievable on a small network. On a larger network with multiple boundary clock tiers, 500 ns to 1 microsecond is more typical.

---

## PTP Lock States

Endpoint devices report their PTP status. Understanding these states is essential for commissioning and fault diagnosis.

**Acquiring / Listening**
The device is receiving Announce messages and participating in BMCA but has not yet completed the synchronisation exchange. Seen during boot-up or after a network change. Normal for a few seconds; abnormal if persistent.

**Locked**
The device has completed the delay measurement exchange and is actively tracking the grandmaster. The offset-from-master is within the configured threshold. This is the normal operating state. Most vendor implementations show the numeric offset-from-master in this state — a good system will show tens to hundreds of nanoseconds.

**Holdover**
The device has lost contact with the grandmaster but is maintaining its clock from internal oscillator memory. A well-specified oscillator (OCXO or better) can maintain timing to within broadcast tolerances for seconds to minutes in holdover. How long holdover is acceptable depends on the internal oscillator quality — cheap oscillators drift fast; disciplined crystal oscillators can hold for many minutes.

**Freerun**
The device has no PTP reference and no useful holdover state. Its clock is running from its own oscillator with no external reference. A device in freerun should not be used for production timing. RTP timestamps from a freerunning device will drift relative to the facility reference.

---

## Common PTP Problems

These are the failures most likely to occur in a real facility.

### Asymmetric Network Paths

PTP's delay calculation assumes packets take the same time in both directions. If the physical path is asymmetric — for example, if Sync messages travel through two switch hops in one direction but three in the other — the calculated offset will be systematically wrong.

In practice, asymmetric paths usually arise from:
- Unequal cable lengths on redundant paths
- Asymmetric routing where PTP messages take different paths through the switch fabric
- Different interface speeds on each end of a link

A 100 ns asymmetry produces a 50 ns offset error. A 1 microsecond asymmetry produces a 500 ns error. For most ST 2110 applications this is acceptable, but for tight reference monitoring or precision frame alignment applications it can be significant.

**Detection**: Graph the offset-from-master over time. A systematic, constant non-zero offset (rather than jitter around zero) suggests path asymmetry.

### Rogue Grandmaster

A misconfigured device on PTP domain 127 that wins the BMCA election and starts acting as grandmaster. This is more common than it should be.

Common sources:
- New IP equipment added to the network with default PTP settings
- Test equipment (analyzers, generators) that enables PTP by default
- Computers with PTP software installed for other purposes
- Devices that have lost their GPS lock but have low Priority 1 configured

**Symptoms**: All or some devices in the facility suddenly shift their offset-from-master. Streams that were locked develop timing errors. The grandmaster identity shown in device PTP status changes to an unexpected EUI-64.

**Prevention**: Set Priority 1 = 255 on every device that should never be grandmaster. Enable BMCA monitoring. Some facility management systems can alert on grandmaster identity changes.

### Insufficient Boundary Clock Support

Switches that do not support boundary clocks forward PTP messages with variable, uncompensated delay. As network load varies, PTP messages spend different amounts of time queued in the switch. The endpoint sees this as timing jitter.

**Symptoms**: Offset-from-master varies widely — perhaps ±5 to ±50 microseconds — even when the network load appears low. The jitter worsens under load. Individual streams work but sensitive equipment (audio with tight synchronisation tolerances, precision monitoring) has intermittent problems.

**Diagnosis**: Check whether the switches in the path have boundary clock or transparent clock enabled. Check whether BC/TC is supported at all on that hardware.

### PTP Domain Mismatch

A device configured for PTP domain 0 (the IEEE default) on a network running domain 127 (the SMPTE default) will not see any Announce messages from the facility grandmaster. It will either go freerun or elect itself grandmaster on domain 0.

**Symptoms**: A device reports "no master" or stays in Listening state indefinitely. Its timing offset grows without bound.

**Fix**: Verify that PTP domain is set to 127 on every device, switch, and grandmaster in the facility.

### GPS Loss on the Grandmaster

If the grandmaster loses its GPS antenna connection, it enters holdover mode. Good grandmaster hardware can hold to within broadcast tolerances for extended periods. But if holdover runs for hours or the oscillator is poor quality, the facility time will drift away from UTC.

For critical facilities, deploy two GPS-locked grandmasters with different antennas and set Priority 1 lower on the primary. If the primary fails, the backup wins BMCA automatically. This requires that both are fed from independent antenna systems — a single antenna cut should not take out both.

---

## Symptoms of PTP Problems

PTP timing errors manifest in specific ways in media:

**Lip sync errors** — Audio and video RTP timestamps are derived from the same PTP clock. If two devices have different clock offsets, their timestamps diverge, and the receiver sees audio that is ahead of or behind the video. Persistent lip sync errors that do not correlate with network delay usually indicate a PTP issue.

**Frame timing violations** — ST 2110-20 senders must transmit packets within a precise time window relative to the frame boundary. If the sender's PTP offset is large, its packets arrive outside the expected window at the receiver and may be dropped or cause buffer overruns.

**Audio clicks and pops** — These can indicate packet loss (a network problem) but also timing discontinuities. An audio device that momentarily loses PTP lock will have a jump in its RTP timestamps; the receiving end-point will see this as a gap in the audio timeline.

**Video tearing or frame jumps** — Related to frame timing violations. If the sender's PTP clock is drifting, the RTP timestamps describing successive frames will not correspond to uniform frame intervals. The receiver may interpolate incorrectly or drop frames.

---

## Monitoring PTP

A well-run facility monitors PTP continuously. Key metrics:

**Offset-from-master** — The most important number. This is the measured difference between the device's local clock and the grandmaster. In normal operation this should be stable and small. Graph this over time; sudden spikes or increasing trends are early warning.

**Grandmaster identity (EUI-64)** — Monitor which device is acting as grandmaster across the facility. Alert on any change — a change means a different device has won BMCA, which should never happen in normal operation.

**Lock state** — Monitor all devices for state transitions out of Locked. A device in Holdover or Freerun is a problem.

**Path delay** — The measured round-trip delay to the grandmaster. This should be relatively stable. Large sudden changes in path delay suggest a network topology change (failover, link flap).

Most professional ST 2110 equipment exposes these metrics via SNMP, syslog, or REST API. Some facility management systems (Grass Valley AMPP, Nevion Virtuoso, Ross Ultrix IP) include PTP dashboards. For smaller facilities, the Meinberg LTOS (if using a Meinberg grandmaster) and equivalent tools from other vendors provide graphical PTP monitoring.

Verifying PTP health at the start of every operational day — or any time a timing-sensitive problem is reported — is good practice. The offset-from-master graph is the oscilloscope of the IP timing world.
