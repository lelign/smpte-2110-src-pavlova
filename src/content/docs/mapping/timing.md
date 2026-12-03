---
title: Timing & Sync
description: How genlock, black burst, and tri-level sync map to PTP (Precision Time Protocol) in ST 2110.
---

Synchronisation is the heartbeat of any broadcast facility. In the SDI world, black burst (for SD) and tri-level sync (for HD) lock every piece of equipment to a common reference. In ST 2110, that role is played by PTP — IEEE 1588 Precision Time Protocol, profiled for broadcast use in SMPTE ST 2059. This page explains how genlock concepts translate to PTP grandmaster hierarchies, what replaces the house sync generator, and what new failure modes engineers need to watch for.

## Sync Concept Mapping

| SDI / Analogue Concept | ST 2110 / PTP Equivalent |
|---|---|
| House sync generator | PTP Grandmaster Clock |
| Black burst (NTSC, PAL) | PTP with ST 2059-2 profile, domain 127 |
| Tri-level sync (HD) | PTP with ST 2059-2 profile, domain 127 |
| Genlock | PTP lock (Ordinary Clock discipline) |
| House sync distribution amp | PTP Boundary Clock (in network switches) |
| Reference loop-through | PTP announce/sync multicast |
| LTC (Linear Time Code) | ST 2059-1 (LTC over PTP or standalone) |
| VITC (Vertical Interval Time Code) | Derived from PTP epoch or carried in ST 2110-40 |
| Frame sync | PTP re-stamping at gateway ingress |
| SPG (Sync Pulse Generator) | GPS-locked PTP Grandmaster |

---

## How SDI Timing Works

In an SDI facility, the house sync generator produces an analog reference signal — black burst or tri-level sync. This signal is distributed to every piece of equipment via a dedicated sync distribution network (typically a separate coax infrastructure from the SDI signals). Each device has a sync input and internally phase-locks its internal oscillator to the incoming reference. This is genlock.

The result: every device produces video at exactly the same frame rate, and the frames are aligned in phase (within the tolerance of the genlock loop). This is why cuts are clean — every SDI signal in the facility is synchronous.

Frame synchronizers exist for signals that enter the facility without being genlocked — satellite feeds, contribution links, cameras without sync inputs. The frame sync buffers the incoming signal and reads it out locked to the house reference, absorbing the phase difference.

---

## How PTP Timing Works

PTP distributes time, not a sync pulse. The Grandmaster clock broadcasts its time to all devices on the network using UDP multicast packets. Each device (Ordinary Clock) disciplines its local clock to match the Grandmaster, achieving nanosecond-level accuracy over a switched Ethernet network.

| PTP Element | Role | Broadcast Equivalent |
|---|---|---|
| Grandmaster Clock | Source of time for the entire domain | House sync generator / SPG |
| Boundary Clock | Re-timestamps PTP messages per port; isolates segments | Sync DA with per-output buffering |
| Ordinary Clock | End device — slave to Grandmaster | Any genlocked device |
| Transparent Clock | Corrects for switch forwarding delay; does not re-timestamp | Sync cable |
| PTP Domain | Logical grouping of clocks sharing the same time | Sync distribution zone |

PTP messages:

| Message | Direction | Purpose |
|---|---|---|
| Announce | Master → Slaves | Advertises master identity and quality |
| Sync | Master → Slaves | Carries master timestamp (T1) |
| Follow_Up | Master → Slaves | Carries precise T1 (two-step mode) |
| Delay_Req | Slave → Master | Slave requests round-trip delay measurement |
| Delay_Resp | Master → Slave | Completes delay measurement |

The slave uses the four timestamps (T1, T2, T3, T4) to calculate both the offset from master and the mean path delay, then corrects its local clock accordingly.

---

## SMPTE ST 2059 Profile

ST 2059 defines how PTP is used in broadcast. It has two parts:

**ST 2059-1** defines the relationship between PTP epoch time and broadcast time codes (SMPTE time code, LTC, etc.).

**ST 2059-2** defines the PTP profile for broadcast facilities. Key parameters:

| Parameter | ST 2059-2 Value | Notes |
|---|---|---|
| PTP Domain | 127 | Separates broadcast PTP from IT/enterprise PTP (domain 0) |
| Profile | SMPTE Broadcast Profile | Based on IEEE 1588-2008 (PTPv2) |
| Transport | IPv4 multicast | UDP |
| Sync message rate | 8/s (default) | 125 ms interval |
| Announce message rate | 1/s (default) | 1 s interval |
| Delay mechanism | End-to-End (E2E) | Standard delay request/response |
| Clock accuracy | ±100 ns to grandmaster | Achievable with GPS-locked GM and BC-enabled switches |

Domain 127 is important. Standard enterprise PTP and IEEE 1588 test equipment often default to domain 0. If a rogue PTP master appears on domain 0, it cannot interfere with your broadcast domain 127 network. Always verify your devices are configured to domain 127.

---

## Best Master Clock Algorithm (BMCA)

PTP grandmaster election is automatic. When multiple clocks capable of acting as grandmaster exist on the same domain, the BMCA selects the best one based on a priority hierarchy.

| BMCA Criterion | Priority | Notes |
|---|---|---|
| Priority1 | Highest | Manually configured; lower number = higher priority |
| Clock Class | Second | 6 = GPS-locked, 7 = holdover (from class 6), 248 = free-run |
| Clock Accuracy | Third | ±100 ns, ±250 ns, etc. |
| Clock Variance ( Allan deviation) | Fourth | Lower = more stable |
| Priority2 | Fifth | Secondary manual priority |
| Clock Identity | Tiebreaker | MAC address-derived; lowest wins |

**Practical implication:** Set your primary GPS-locked grandmaster to Priority1 = 128 (default) and Clock Class = 6. A grandmaster that loses GPS lock transitions from Clock Class 6 to Clock Class 7 (holdover). If both GMs have the same Priority1, Clock Class 6 wins over 7 automatically. No manual failover needed — BMCA handles it.

Never set Priority1 = 0 on a device unless it is a deliberate grandmaster. Some devices default to Priority1 = 128 on their internal oscillator, which can cause them to advertise themselves as grandmaster candidates.

---

## GPS-Locked Grandmaster

For broadcast use, the PTP Grandmaster must be traceable to UTC (Coordinated Universal Time). GPS is the standard source.

| Component | Function |
|---|---|
| GPS antenna | Receives satellite signals; mounted with clear sky view |
| GPS receiver | Decodes satellite timing; outputs 1 PPS (pulse per second) |
| GNSS-disciplined oscillator | Steers a high-stability OCXO or rubidium oscillator to 1 PPS |
| PTP Grandmaster software | Generates PTP announce/sync messages from the disciplined oscillator |
| NTP server (optional) | Provides NTP time from the same source for IT systems |

The 1 PPS signal from GPS is accurate to within ~30 ns of UTC. The grandmaster disciplines its internal clock to this pulse, achieving Clock Class 6 (locked to primary reference). In holdover (GPS signal lost), the oscillator free-runs — a rubidium oscillator will hold accuracy for hours; a TCXO will drift within minutes.

**Redundant grandmaster:** Deploy two GPS-locked grandmasters with different Priority1 values, or identical Priority1 values and let BMCA elect based on Clock Class. Both GMs must be on the same PTP domain. When the primary GM fails or loses GPS lock, the secondary takes over automatically.

---

## Boundary Clocks in Network Switches

This is the most important infrastructure consideration. PTP accuracy degrades with each hop across a switch if the switch does not support Boundary Clock (BC) or Transparent Clock (TC) behaviour.

| Switch PTP Mode | Behaviour | Accuracy Impact |
|---|---|---|
| None (PTP unaware) | Forwards PTP packets as regular traffic; variable queuing delay | Poor — PDV corrupts timing |
| Transparent Clock (TC) | Measures and corrects its own forwarding delay in Correction Field | Good — removes switch latency from measurement |
| Boundary Clock (BC) | Terminates PTP on each port; acts as local master to downstream slaves | Best — scales to large networks |

For ST 2110, switches must support Boundary Clock or Transparent Clock. PTP-unaware switches are not acceptable in a ST 2110 facility.

Boundary Clock deployment:

```
[GPS Grandmaster]
        |
   [Core Switch BC]          ← Slaves to GM, masters to edge
    /         \
[Edge BC]   [Edge BC]        ← Slaves to core, masters to devices
  /   \       /   \
[Dev] [Dev] [Dev] [Dev]      ← Ordinary Clocks, slave to edge BC
```

Each Boundary Clock terminates the PTP session from upstream and provides a fresh PTP session to downstream devices. This prevents scale issues — a single GM can only handle a limited number of direct slaves before Sync message rate and delay_req/resp traffic becomes unmanageable. BCs in switches make the grandmaster load constant regardless of device count.

---

## Media Clocks and RTP Timestamps

RTP packets carry a timestamp in the RTP header. For ST 2110-20 (video), this timestamp identifies when the first sample of the video frame was captured, referenced to the PTP epoch.

| Concept | Detail |
|---|---|
| RTP clock rate | 90 kHz for video (ST 2110-20), 48 kHz for audio (ST 2110-30) |
| RTP epoch | Coincides with PTP epoch (1970-01-01 00:00:00 TAI) |
| Timestamp calculation | `RTP_TS = (PTP_time × RTP_clock_rate) mod 2^32` |
| Timestamp rollover | Occurs every ~13.25 hours (video, 90 kHz) |

The RTP timestamp is not a clock — it is a label that tells the receiver when a packet's content should be presented. The receiver compares the RTP timestamp against its own PTP-disciplined clock and schedules playout accordingly. This is how multiple flows (video, audio, ancillary) from different sources arrive synchronised: they all share the same PTP time reference, so their RTP timestamps are comparable.

**Drift without PTP:** If a device is not locked to PTP, its RTP timestamps will drift relative to the grandmaster. A 10 ppm oscillator drifts 10 μs per second — enough to cause audio lip sync error within minutes, and frame-level timing errors within hours. Every device in an ST 2110 facility must be PTP-locked.

---

## Frame Synchronizer Equivalent

In SDI, frame syncs handle signals that enter the facility asynchronous to house sync — satellite feeds, remote cameras, contribution links. In ST 2110, asynchronous sources enter via gateway devices.

| Step | SDI | ST 2110 |
|---|---|---|
| 1 | Signal arrives, unknown phase | Packets arrive with arbitrary RTP timestamps |
| 2 | Frame sync buffers signal | Gateway buffers incoming video |
| 3 | Frame sync reads out on house sync | Gateway re-stamps RTP timestamps to current PTP time |
| 4 | Signal is now facility-synchronous | Flow is now PTP-synchronous |
| 5 | Can be cut cleanly | Can be switched cleanly |

The gateway performing PTP re-stamping is the functional frame sync. It introduces one frame of latency, as does an SDI frame sync. After re-stamping, the flow participates in the facility's synchronous domain.

---

## Genlock vs PTP Comparison

| Aspect | Genlock (SDI) | PTP (ST 2110) |
|---|---|---|
| Reference signal | Analog voltage waveform | Digital UDP packets |
| Distribution | Dedicated coax infrastructure | Shared Ethernet network |
| Accuracy | ±1 line (microseconds) | ±100 ns (with BC-enabled switches) |
| Redundancy | Secondary house sync, manual failover | Automatic BMCA election |
| Scale | One sync output per DA port | Unlimited (Boundary Clock scales) |
| New device installation | Run sync cable, set genlock | Configure PTP domain, lock verified by device |
| Failure mode | Loss of sync reference → all devices free-run | GM failure → BMCA elects new GM, or holdover |
| Cross-facility timing | Requires SPG per location, then LTC/VITC for correlation | Single PTP domain spans facilities if network connected |
| Setup complexity | Low — connect sync, adjust phase | Higher — PTP domain, BC configuration, IGMP |
| Monitoring | Scope on sync loop | PTP monitoring software (Meinberg, NetTime) |

PTP is more complex to set up but offers significant advantages: no separate sync wiring infrastructure, automatic failover, sub-microsecond accuracy, and trivial multi-site extension via WAN PTP.

---

## Common Timing Problems and Symptoms

| Symptom | Likely Cause | Investigation |
|---|---|---|
| Audio/video lip sync error | Device not locked to PTP, or wrong domain | Check PTP lock status; verify domain 127 |
| Gradual lip sync drift | PTP accuracy degrading; switch without BC | Check PTP offset stats; inspect switch BC mode |
| Frame tearing on output | Receiver not PTP-locked; timing offset exceeds buffer | Check RTP timestamp vs PTP clock on receiver |
| Periodic audio glitch | PTP step correction on slave device | Check for GM failover event; examine PTP event log |
| Signal lost on switch | GM failed; devices in holdover exhausted | Check GM status; GPS signal; BMCA election logs |
| Interoperability failure | PTP domain mismatch (device on domain 0 vs 127) | Check all device PTP domain settings |
| Frame rate mismatch | Device locked to wrong frame epoch | Verify ST 2059-2 epoch configuration |
| Timestamp rollover glitch | ~13.25 h rollover not handled by receiver | Update firmware; verify receiver handles 32-bit rollover |

The most common field problem is domain mismatch. A device that ships with PTP domain 0 as default will not lock to a domain 127 grandmaster. It will appear to operate (the device may free-run or use its own internal clock) but timing will drift. Always check the PTP domain setting on every device during commissioning.

The second most common problem is switches without Boundary Clock support. If you can achieve ±1 μs offset in testing but degrade to ±10 μs or worse in production, suspect switch PTP mode. Enable BC on all switches in the media network path.
