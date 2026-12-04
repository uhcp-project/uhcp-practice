# UHCP in Practice

This guide describes a multimodal application built around a text-based large language model. Adapters translate the formats used by specialized models and handle the UHCP fields assigned to them. A central UHCP unit assembles their contributions into one message for the LLM and routes portions of its reply back to the responsible adapters.

## Documents

- [English application guide](UHCP-Practical-Application.en.md)
- [Deutsche Praxisanwendung](UHCP-Praxisanwendung.de.md)

Each guide includes a diagram of the architecture and an example conversation. The [UHCP specification](https://github.com/uhcp-project/uhcp-specification) defines the exchange format.

## Licensing

| Material | License |
|---|---|
| Application guides in English and German, the two brain-analogy diagrams, and this README | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) |
| JSON examples identified in either guide | [MPL 2.0](LICENSES/MPL-2.0.txt) |

Use **UHCP Project** for attribution.
