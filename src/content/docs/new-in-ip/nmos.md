---
title: NMOS Discovery & Control
description: How AMWA's Networked Media Open Specifications handle device discovery (IS-04) and connection management (IS-05) in ST 2110 facilities — and what the other IS specs cover.
---

In an SDI facility, routing is physical. You can see cables. You can trace a signal by following the coax. You can label every patch point and every crosspoint on the router matrix. If something is connected, there is a wire proving it.

IP changes all of that. Streams exist as multicast group memberships and RTP flows. There is nothing to trace with your hands. A device can be streaming HD video to twenty receivers and you would not know it by looking at the switch. This invisibility is not a flaw — it is what gives IP routing its flexibility — but it creates a real problem: how does anything know what is on the network, where it is, and how to connect to it?

That is the problem NMOS solves.

## What NMOS Is

**NMOS** stands for Networked Media Open Specifications. It is a family of open API specifications developed by AMWA (Advanced Media Workflow Association). AMWA is the same industry body behind MXF; NMOS is their contribution to the IP live production world.

NMOS is **not part of ST 2110**. It is a separate, complementary set of specifications. ST 2110 defines how to format and transport media over IP. NMOS defines how to discover devices and manage connections. You need both for a working facility, but they come from different standards bodies and evolve independently.

All NMOS specifications are free and published on GitHub at [amwa-tv/nmos](https://github.com/amwa-tv). This is different from SMPTE standards, which are sold documents. You can read every NMOS spec, file issues, and even contribute pull requests.

## The Resource Model

Before getting into individual specs, it helps to understand the six resource types that NMOS defines. Everything in the system is described using these:

| Resource | What it represents |
|----------|--------------------|
| **Node** | A physical or virtual device (a camera, server, encoder, etc.) |
| **Device** | A functional unit within a Node (a Node can have multiple Devices) |
| **Source** | The origin of media content — a concept, not a transport address |
| **Flow** | A specific encoding/format of a Source (e.g., 1080i59.94 UYVY) |
| **Sender** | The network endpoint that transmits a Flow (has an IP address and port) |
| **Receiver** | The network endpoint that can receive a Flow |

Think of it this way: a camera is a Node. Its video output section is a Device. The live camera feed is a Source. The specific 1080i encoding is a Flow. The multicast stream being transmitted is a Sender. A downstream monitor that can display it is a Receiver.

This hierarchy matters because it lets controllers ask useful questions: "What Sources are on the network? What Flows do they offer? Which Receivers can accept which Flows?"

## IS-04: Discovery and Registration

IS-04 is the phone book for your IP facility.

Every NMOS-capable device registers itself — its Node, Devices, Sources, Flows, Senders, and Receivers — with a central **Registry**. The Registry is a service running on the network, typically on a management server. Once registered, any controller can query the Registry to get a complete picture of everything on the network.

The Registry exposes a REST API. To see all registered Senders, you make an HTTP GET to `/x-nmos/query/v1.3/senders`. You get back JSON describing every Sender: its ID, label, multicast address, SDP, and which Receiver it is currently connected to (if any).

### Finding the Registry

Before a device can register, it needs to find the Registry. IS-04 uses **mDNS/DNS-SD** for this — the same zero-configuration discovery mechanism that macOS uses to find printers on a local network. The Registry advertises itself with a specific service type (`_nmos-registration._tcp`). Devices listen for that advertisement and register automatically when they boot.

For larger or multi-subnet facilities, you can configure static DNS-SD entries so devices find the Registry across VLAN boundaries without multicast mDNS traffic crossing subnets.

### Heartbeats and Health

Registration is not a one-time event. Devices send periodic **heartbeat** HTTP requests to the Registry to confirm they are still alive. If a device stops sending heartbeats — it powered off, lost network connectivity, crashed — the Registry ages out its resources after a configurable timeout. Controllers automatically see stale resources disappear.

This gives you live inventory. At any moment, the Registry reflects what is actually online.

## IS-05: Connection Management

IS-05 is the routing API. It replaces physical patching, router crosspoint commands, and serial router control protocols like SW-P-08.

Making a connection in IS-05 is an HTTP PUT request to the Receiver's `/staged` endpoint, specifying which Sender to connect to. The system resolves the SDP for that Sender and delivers it to the Receiver as part of the connection request. The Receiver uses the SDP to configure its multicast join and RTP decode parameters.

```
PUT /x-nmos/connection/v1.1/single/receivers/{receiver-id}/staged
{
  "master_enable": true,
  "sender_id": "a8f5f167-f29e-4a82-b034-2d50dd5ab57b",
  "activation": {
    "mode": "activate_immediate"
  }
}
```

The equivalent SDI operation is selecting a crosspoint on a router: "route Camera 3 to Monitor 7." IS-05 does the same thing, but the "cable" is a multicast subscription configured by the Receiver itself.

### Activation Modes

IS-05 supports three activation modes:

- **Immediate** — the connection happens as soon as the request is processed
- **Scheduled absolute** — activate at a specific PTP timestamp
- **Scheduled relative** — activate N nanoseconds from now

Scheduled activation is important for productions where you need multiple connections to change simultaneously — cutting a show-critical signal path mid-program, for instance. Coordinating activations to a PTP timestamp gives you frame-accurate switching across multiple devices without a synchronization protocol between them.

### The SDP Exchange

In IS-05, the Sender's SDP is available from the Registry (via IS-04) and is delivered to the Receiver automatically during connection setup. You do not manually copy SDP files between devices. This is one of the concrete workflow improvements NMOS provides over manual IP configuration.

## The Other IS Specs

IS-04 and IS-05 are the foundation that almost every NMOS deployment uses. The remaining specifications are more specialized:

### IS-06: Network Control

IS-06 provides an API for managing the network itself — specifically, controlling which multicast groups are allowed on which switch ports. It lets a controller provision IGMP memberships and multicast routing rules on the network infrastructure directly, rather than relying on IGMP snooping and hoping the network figures it out. IS-06 requires network switch support and is less widely deployed than IS-04/IS-05.

### IS-07: Event and Tally

IS-07 replaces GPI/GPO wiring and tally bus systems. It defines a WebSocket-based protocol for publishing and subscribing to discrete events: boolean values (on/off), numbers, and strings. A device can publish a "tally active" boolean event; any IS-07 subscriber — a light, a monitor processor, a production system — can receive it without any physical wiring.

The transport is WebSocket rather than HTTP polling, because tally events need to arrive quickly. IS-07 also supports MQTT as an alternative transport for constrained devices.

### IS-08: Audio Channel Mapping

IS-08 lets controllers reconfigure the audio channel routing inside a device at runtime via REST API. A device receiving a 16-channel audio flow can be told to map channel 7 to its output channel 1, without touching the device's local UI. This replaces manual de-embed/re-embed patching for audio shuffles.

### IS-09: System Parameters

IS-09 provides a bootstrap configuration endpoint. Devices query it on startup to discover system-wide settings: NTP/PTP server addresses, DNS servers, syslog targets, and authorization server location. It reduces the per-device configuration burden, particularly useful when deploying many identical devices.

### IS-10: Authorization

IS-10 adds OAuth2-based security to NMOS APIs. Without IS-10, any device on the management network can query the Registry or send connection commands. IS-10 requires devices and controllers to authenticate with a token from an authorization server before making API calls. It is increasingly required for public cloud and remote production deployments where the management network is not physically isolated.

### IS-12: Control Protocol (NCP)

IS-12 is a device parameter control API — more like a replacement for SNMP or vendor-specific HTTP control APIs than for routing. It provides a standard model for exposing and modifying device parameters: gain settings, crosspoint configurations, signal processing parameters, and similar operational controls. It uses WebSocket for low-latency bidirectional communication. IS-12 adoption is growing but is less universal than IS-04/IS-05.

## Open Source Implementations

You do not need to build NMOS from scratch. Several open source implementations are available:

- **[sony/nmos-cpp](https://github.com/sony/nmos-cpp)** — Sony's C++ implementation of IS-04, IS-05, IS-07, IS-08, IS-09. Widely used as the basis for device firmware and controllers.
- **[BBC R&D NMOS repos](https://github.com/bbc/nmos-testing)** — The BBC's NMOS testing tool validates IS-04/IS-05/IS-06/IS-07/IS-08 compliance. Essential for testing your own implementations.
- **[easy-nmos](https://github.com/rhastie/easy-nmos)** — A Docker Compose bundle that spins up a working NMOS registry, controller, and mock devices in minutes. The fastest way to get hands-on with the API before touching real equipment.

## What NMOS Looks Like in Practice

In a real facility, the NMOS workflow for routing a camera to a monitor looks like this:

1. Camera boots, discovers the Registry via mDNS, registers its Node, Device, Source, Flow, and Sender.
2. Monitor boots, discovers the Registry, registers its Node, Device, and Receiver.
3. A production control system (a routing panel, an NLE, a custom web app) queries the Registry and presents the camera's Sender and the monitor's Receiver to the operator.
4. The operator makes a route. The controller sends an IS-05 PUT to the monitor's Receiver.
5. The monitor joins the camera's multicast group and starts displaying the video.

The entire flow happens without the operator knowing the multicast address, the SDP, or the network port. That invisibility — the IP streams — is now managed by the system rather than by the engineer.

One honest caveat: many facilities use NMOS for discovery (IS-04) but use **vendor-specific control protocols** for their routing infrastructure, particularly where large SDI routers are still in the signal path or where vendor software has tighter integration with specific hardware. IS-04 interoperability is strong; full IS-05 interoperability across vendors is improving but still requires testing.

## Related Topics

- **[SDP](/new-in-ip/sdp/)** — The Session Description Protocol files that describe each stream, delivered via IS-05
- **[Multicast](/new-in-ip/multicast/)** — How IP multicast works and how IGMP memberships are managed
- **[Network Architecture](/new-in-ip/network-architecture/)** — Switch and VLAN design that supports NMOS management traffic
