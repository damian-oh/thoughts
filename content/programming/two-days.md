---
created: 2026-12-17
title: Two Days
tags:
  - hardware
  - integration
  - debugging
aliases:
  - /two-days
---

I spent the last two days replacing an existing system with an open-source one.

There were eight sensors connected to a [[No Space Left to Delete|Raspberry Pi]] at our office in Seoul. I was working from my home in Canada.

I was familiar with the hardware. I had worked on the previous system, which had been running for quite some time. The new backend ran on Node.js. I had never written a backend in JavaScript.

As usual, I expected to encounter problems I had not anticipated.

I started by going through the source code and database of the existing system to check how the sensors were configured. I also looked at the [MQTT](https://mqtt.org/) broker settings in the new backend.

The plan was to have a Python program read the sensors over [Modbus](https://en.wikipedia.org/wiki/Modbus) and publish the readings to the new server via MQTT.

I gave [Codex](https://chatgpt.com/codex) the relevant information. Codex wrote almost all of the code. I read through it, made a few changes where necessary, and ran it on the Raspberry Pi. We also discussed what to try when something went wrong.

I wanted to start with simulated data, connect one or two actual sensors, and then move on to all eight.

After installing Node.js and the necessary dependencies, I started the server. The HTTP server and the MQTT broker were running. There was a missing executable for video streaming, but I had no immediate use for video. I left it alone.

The server had a web interface. I wanted to open it on my computer, but the Raspberry Pi was on a different network, on the other side of the world.

I asked Codex how I could access it.

An [SSH tunnel](https://en.wikipedia.org/wiki/Tunneling_protocol#Secure_Shell_tunneling).

I forwarded two ports, one for the web interface and the other for real-time updates over MQTT. I registered a simulated device, approved it, and connected its temperature and humidity readings to the corresponding fields in the web interface.

The numbers changed every three seconds.

I could move on.

The first actual sensor I tried was an indoor temperature and humidity sensor. It did not respond. I tried the outdoor one. It worked.

Codex suggested a few things we could try, including running a Python script directly in the terminal on the Raspberry Pi.

I called the office in Seoul instead.

Someone had temporarily disconnected the indoor sensor. Once it was plugged back in, it worked.

I connected the readings from the actual sensors to the web interface and moved on to the remaining six.

In addition to indoor and outdoor temperature and humidity, I wanted to collect readings for CO₂ concentration, soil temperature, soil moisture, electrical conductivity, wind direction, wind speed, solar radiation, and rain.

I had Codex put the configuration for all eight sensors into a single YAML file.

Three of them did not respond. They were the CO₂, wind direction, and solar radiation sensors.

My first suspicion was that something was wrong with the hardware. Still, the previous system had been working well for a long time, and I could not rule out the possibility that I had configured something differently.

I went back to the old source code and database. The serial port, device addresses, and communication settings were the same.

I remembered encountering a similar problem when developing the previous system. At the time, I had introduced a short delay between requests to the sensors on the [RS-485](https://en.wikipedia.org/wiki/RS-485) bus.

We tried waiting 0.2 seconds before each request.

All eight sensors responded.

Why 0.2 seconds? It was the value I had used before.

We added a `read_delay` setting to the program, set it to `0.2` in the configuration file, and ran the test again. All eight sensors returned `GOOD`.

I was relieved. [[like-python-like-c|I could move on]].

The next task was to get all the readings onto the facility management page. Some of the fields I needed were already there. I added the others and subscribed each field to the corresponding MQTT topic.

The soil sensor was reporting the temperature correctly, but both the moisture and electrical conductivity readings were zero. So was the solar radiation reading.

I suspected that the explanation was somewhere in Seoul.

The soil was dry, and the solar radiation sensor still had its cover on.

A little later, both issues were resolved. I could now see readings from all eight sensors changing on the screen in front of me.

The data logging service was running, although I had yet to verify whether the readings were actually being saved to the database. I also wanted to see how reliably the system would run over an extended period and make sure everything would start automatically after a reboot.

There was still the matter of the missing video streaming executable.

Some of the problems were frustrating. Some were interesting. Quite often, they were both.

I would sit down at my computer, and before I knew it, three or four hours had passed.

That was how I spent the last two days.

I liked it.
