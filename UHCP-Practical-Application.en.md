# UHCP in Practice

*A text-based language model at the center of multimodal communication*

A text-based language model can shape an audible and visible contribution to a conversation by specifying its wording and how it should be expressed. The **Universal Human Communication Protocol (UHCP)** provides a common JSON format for this exchange. A central UHCP unit collects the translated findings from specialized models and sends them to the central large language model (LLM) as one message. The LLM's reply contains the wording and expressive cues for speech synthesis and an avatar to render in the next turn.

This document describes one possible application of **UHCP Draft 0.3**. The format is defined in the [UHCP specification](https://github.com/uhcp-project/uhcp-specification).

![Brain analogy for the UHCP architecture. Text, audio, and vision adapters feed the central UHCP unit. The unit exchanges UHCP JSON with the text-based LLM and routes the reply to speech and avatar adapters.](UHCP-Brain-Analogy.en.png)

*The colored regions represent technical roles. The arrows show where adapter contributions come together and how the reply is routed.*

## 1. The central UHCP unit and registered adapters

The central UHCP unit tracks the registered adapters and their responsibilities in each direction. Registration defines the UHCP fields or annotations an adapter contributes and those it receives for rendering. Annotation assignments can depend on the channel, dimension, and signal. Registration can also specify shared input such as the core text when an adapter needs it to resolve character positions.

| Direction | Role of the central UHCP unit |
|---|---|
| **To the central LLM** | The unit collects the adapter contributions for the same turn. It combines the core text, annotations, and metadata into a complete Communication JSON message, validates it, and sends it to the central LLM as JSON text. |
| **From the central LLM** | The unit receives and validates the complete reply. It splits the reply according to the registered responsibilities and routes the relevant portion to each adapter. Character positions remain tied to the reply's core text. |

Each adapter translates **only the fields and signals for which it is registered**. Within that scope, it handles all format conversion for both the input its model expects and the output the model produces.

| Direction | Role of the adapter |
|---|---|
| **UHCP → model** | The adapter translates its portion of the reply into the model's expected parameters, units, and text references. It then sends the translated input to the specialized model. |
| **Model → UHCP** | The adapter translates the results it is responsible for and passes its contribution to the central UHCP unit. It maps the results to the appropriate UHCP fields and signals while preserving provenance, reported uncertainties, and known capture gaps. Where positions reported by a model can be aligned, the adapter converts them to references into the UHCP core text. |

At this interface, the central LLM receives and produces only complete Communication JSON messages. Individual adapter contributions and routed portions of a reply are exchanged within the application. If a model can render an expressive instruction only partially, its adapter reports the limitation to the application.

## 2. From the conversation to the central language model

The application captures the channels selected for the exchange. A speech recognition model produces the core text. An audio model detects cues such as pauses and emphasis. A vision model describes recognizable cues such as gaze direction or a nod. Each model can return results in its own format.

The central UHCP unit combines contributions for the same turn. Once the core text is fixed, the responsible adapters align their signals with that version. A span (`span`) ties a signal to a passage. An anchor (`anchor`) places an event between two characters. An annotation can also cover the entire turn. A wordless contribution such as a shake of the head can stand on its own.

The message preserves the source of each finding. A measured pause duration uses `measured`, and a detected gaze direction uses `observed`. When a hand covers the mouth, the message can report the known occlusion in the video channel. The central LLM receives the available signals and their references together in one Communication JSON message.

## 3. From the central language model to playback

The central LLM interprets the incoming message and crafts a new turn. It chooses the wording and the expressive cues it wants to convey. It can emphasize a word, add a pause, or direct the avatar to nod at a particular part of a sentence. The reply is an independent Communication JSON message. Its expressive instructions use the provenance type `generated`. The recipient's interpretation of the incoming message remains private.

The central UHCP unit gives the registered speech adapter the text and any emphasis, pauses, and rate settings assigned to it. The registered avatar adapter receives the intended movements and their references. Each adapter translates its portion into the input format of its model and sends it there. The models render the instructions within their capabilities.

For synchronized playback, the application can map UHCP character ranges onto the actual audio track. If the synthesizer says “step by step” more slowly, the phrase's timing in the audio changes. Its character range still identifies the same phrase. When the synthesizer supplies word timings in its own format, the speech adapter translates them and aligns them with the UHCP text. Alternatively, the timings can be found by aligning the text with the audio track. The application can then schedule the nod for the same passage.

## 4. A complete dialogue exchange

Kim says “I don't know if I can do it.” In this fictional example, a short pause is measured after “know”. Kim looks down while saying “if I can do it”.

### Input to the central LLM

The speech recognition adapter supplies the core text, the audio analysis adapter supplies the measured pause, and the vision adapter supplies the gaze direction. The central UHCP unit assembles these contributions into the message below. The pause is at `anchor: 12`, immediately after “know” and before the following space. The half-open range `[13, 28)`, encoded as `[13, 28]`, covers “if I can do it.”

This JSON example is licensed under the [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/).

```json
{
  "version": "0.3",
  "metadata": {
    "message_id": "m-01",
    "conversation_id": "dialog-1",
    "sender": { "id": "p-1", "name": "Kim" },
    "receiver": { "id": "a-1" },
    "language": "en",
    "communication_channels": ["audio", "video"]
  },
  "communication": {
    "verbal": {
      "text": "I don't know if I can do it.",
      "origin": {
        "kind": "observed",
        "source": { "type": "model", "id": "speech-recognition-1" }
      }
    },
    "annotations": [
      {
        "dimension": "temporal",
        "signal": "pause",
        "channel": "audio",
        "anchor": 12,
        "duration_ms": 350,
        "origin": {
          "kind": "measured",
          "source": { "type": "software", "id": "audio-analysis-1" }
        }
      },
      {
        "dimension": "nonverbal",
        "signal": "description",
        "channel": "video",
        "span": [13, 28],
        "value": "Looks down",
        "origin": {
          "kind": "observed",
          "source": { "type": "model", "id": "vision-analysis-1" }
        }
      }
    ]
  }
}
```

### Reply from the central LLM

The model replies, “We'll take it step by step.” It directs the synthesizer to speak softly throughout the sentence and emphasize “step by step”. It also directs the avatar to nod at that phrase. The emphasis and the nod share the range `[14, 26)`.

This JSON example is licensed under the [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/).

```json
{
  "version": "0.3",
  "metadata": {
    "message_id": "m-02",
    "conversation_id": "dialog-1",
    "reply_to": "m-01",
    "sender": { "id": "a-1" },
    "receiver": { "id": "p-1", "name": "Kim" },
    "language": "en",
    "communication_channels": ["audio", "video"]
  },
  "communication": {
    "verbal": {
      "text": "We'll take it step by step.",
      "origin": {
        "kind": "generated",
        "source": { "type": "model", "id": "dialogue-model-1" }
      }
    },
    "annotations": [
      {
        "dimension": "paraverbal",
        "signal": "description",
        "channel": "audio",
        "global": true,
        "value": "Speak softly",
        "origin": {
          "kind": "generated",
          "source": { "type": "model", "id": "dialogue-model-1" }
        }
      },
      {
        "dimension": "paraverbal",
        "signal": "emphasis",
        "channel": "audio",
        "span": [14, 26],
        "value": 0.65,
        "origin": {
          "kind": "generated",
          "source": { "type": "model", "id": "dialogue-model-1" }
        }
      },
      {
        "dimension": "nonverbal",
        "signal": "gesture",
        "channel": "video",
        "span": [14, 26],
        "value": "nod",
        "origin": {
          "kind": "generated",
          "source": { "type": "model", "id": "dialogue-model-1" }
        }
      }
    ]
  }
}
```

The central UHCP unit sends the speech adapter the core text, the “Speak softly” instruction, and the emphasis annotation. The adapter translates them for the synthesizer. The emphasis strength of `0.65` is a relative target. The avatar adapter receives `nod` and its text reference and translates them for the avatar model. If the synthesizer supports only sentence-wide loudness control, the speech adapter passes on the instruction it can fulfill and reports that the emphasis on the selected phrase will be omitted.

## 5. What to test in an implementation

- **Capture.** Do the wording, pauses, and visual observations match the recording? Does each known gap identify the affected channel and, where possible, the affected passage?
- **Central UHCP unit.** Does the incoming message combine contributions for the same turn? Does each registered adapter receive its assigned response fields and references?
- **Adapters.** Does each model accept the translated input? Do the results translated back to UHCP preserve the model's findings, units, sources, and text references?
- **Reply.** Does the generated JSON conform to the specification? Do the spans select the intended words? Can the connected models render the selected cues?
- **Playback.** Is the intended emphasis audible? Does the avatar nod during the intended words? Does that alignment hold when the speech rate changes?

Schema validation checks the structure of the messages. Assessing how much of the original conversation survives and how well the reply comes across requires the recording and the rendered output.

## Licensing

The prose in this document is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The marked JSON blocks are licensed under [MPL 2.0](https://www.mozilla.org/MPL/2.0/). Credit **Universal Human Cognition Project (UHCP)** for attribution.
