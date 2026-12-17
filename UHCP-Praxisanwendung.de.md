# UHCP in der Praxis

*Ein textbasiertes Sprachmodell als Zentrale für multimodale Kommunikation*

Ein textbasiertes Sprachmodell kann einen hörbaren und sichtbaren Gesprächsbeitrag gestalten, indem es neben dem Wortlaut auch dessen Ausdruck beschreibt. Das **Universal Human Communication Protocol (UHCP)** liefert dafür ein gemeinsames JSON-Format. Eine zentrale UHCP-Einheit sammelt die übersetzten Befunde der spezialisierten Modelle und übermittelt sie als eine Nachricht an das zentrale LLM. Die Antwort des LLM enthält den Wortlaut und die Ausdruckssignale, die Sprachausgabe und Avatar im nächsten Gesprächsbeitrag umsetzen sollen.

Dieses Dokument beschreibt eine mögliche Anwendung von **UHCP Draft 0.3**. Die Formatregeln stehen in der [UHCP-Spezifikation](https://github.com/uhcp-project/uhcp-specification).

![Gehirn-Analogie zur UHCP-Architektur. Text-, Audio- und Bild-Adapter speisen die zentrale UHCP-Einheit. Diese tauscht UHCP-JSON mit dem Text-LLM aus und verteilt die Antwort an Stimm- und Avatar-Adapter.](UHCP-Gehirn-Analogie.de.png)

*Die farbigen Funktionsbereiche veranschaulichen die technischen Zuständigkeiten. Die Pfeile zeigen, wo Beiträge zusammenlaufen und wie die Antwort verteilt wird.*

## 1. Zentrale UHCP-Einheit und registrierte Adapter

Die zentrale UHCP-Einheit kennt die registrierten Adapter und ihre Zuständigkeiten je Richtung. Die Registrierung legt fest, welche UHCP-Felder oder Annotationen ein Adapter beisteuert und welche er zur Ausgabe erhält. Bei Annotationen lässt sich die Zuständigkeit nach Kanal, Dimension und Signal bestimmen. Die Registrierung kann auch gemeinsam benötigte Angaben wie den Kerntext vorsehen, wenn ein Adapter ihn für seine Zeichenbezüge braucht.

| Richtung | Aufgabe der zentralen UHCP-Einheit |
|---|---|
| **Zum zentralen LLM** | Die Einheit sammelt die Beiträge der Adapter zu demselben Gesprächsbeitrag. Sie fügt Kerntext, Annotationen und Metadaten zu einem vollständigen Communication JSON zusammen, prüft die Nachricht und übermittelt sie als JSON-Text an das zentrale LLM. |
| **Vom zentralen LLM** | Die Einheit empfängt und prüft das vollständige Antwort-JSON. Anschließend zerlegt sie die Antwort anhand der registrierten Zuständigkeiten und leitet jedem Adapter den Teil zu, für den er zuständig ist. Zeichenbezüge bleiben an den Kerntext der Antwort gebunden. |

Jeder Adapter übersetzt **ausschließlich die Felder und Signale, für die er registriert ist**. Für diesen Teil übernimmt er die gesamte Formatübersetzung, sowohl für das erwartete Eingabeformat seines Modells als auch für dessen Ausgabeformat.

| Richtung | Aufgabe des Adapters |
|---|---|
| **UHCP → Modell** | Der Adapter übersetzt den zugeteilten Teil der Antwort in die erwarteten Parameter, Einheiten und Textbezüge des Modells. Die übersetzte Eingabe sendet er an das spezialisierte Modell. |
| **Modell → UHCP** | Der Adapter übersetzt die Ergebnisse aus seinem Zuständigkeitsbereich und übergibt seinen Beitrag an die zentrale UHCP-Einheit. Er ordnet die Ergebnisse den passenden UHCP-Feldern und Signalen zu und übernimmt Herkunft, vorhandene Unsicherheitsangaben und bekannte Erfassungslücken. Modellbezogene Positionen überführt er, soweit zuordenbar, in Bezüge auf den UHCP-Kerntext. |

Das zentrale LLM empfängt und erzeugt an seiner Schnittstelle ausschließlich vollständige Communication-JSON-Nachrichten. Die einzelnen Adapterbeiträge und die zugeteilten Antwortteile werden innerhalb der Anwendung ausgetauscht. Wenn ein Modell eine Ausdrucksvorgabe nur teilweise umsetzen kann, gibt sein Adapter diese Einschränkung an die Anwendung weiter.

## 2. Vom Gespräch zum zentralen Sprachmodell

Die Anwendung erfasst die für den Austausch vorgesehenen Kanäle. Eine Spracherkennung erstellt den Kerntext. Ein Audiomodell ermittelt beispielsweise eine Pause oder eine Betonung. Ein Bildmodell beschreibt erkennbare Signale wie eine Blickrichtung oder ein Nicken. Jedes dieser Modelle kann seine Ergebnisse in einem eigenen Format liefern.

Die zentrale UHCP-Einheit führt die Beiträge zum selben Gesprächsbeitrag zusammen. Sobald der Kerntext feststeht, beziehen die zuständigen Adapter ihre Signale auf diese Textfassung. Ein Zeichenbereich (`span`) verbindet ein Signal mit einem Textabschnitt. Ein Anker (`anchor`) setzt ein Ereignis zwischen zwei Zeichen. Eine Angabe kann sich auch auf den ganzen Beitrag beziehen. Wortlose Beiträge wie ein Kopfschütteln können eigenständig übertragen werden.

Die Herkunft bleibt dabei erhalten. Eine gemessene Pausendauer trägt `measured`, eine erkannte Blickrichtung `observed`. Wenn eine Hand den Mund verdeckt, kann die Nachricht die bekannte Verdeckung im Bildkanal angeben. Das zentrale Modell erhält die verfügbaren Signale samt ihren Bezügen in einer gemeinsamen Communication-JSON-Nachricht.

## 3. Vom zentralen Sprachmodell zur Ausgabe

Das zentrale LLM interpretiert die empfangene Nachricht und gestaltet einen neuen Gesprächsbeitrag. Es bestimmt sowohl den Wortlaut als auch die Ausdruckssignale, die es mitgeben möchte. Dazu kann es beispielsweise ein Wort betonen, eine Pause einfügen oder dem Avatar ein Nicken für einen bestimmten Satzteil vorgeben. Die Antwort ist eine eigenständige Communication-JSON-Nachricht. Ihre Ausdrucksvorgaben tragen die Herkunft `generated`. Die private Deutung des empfangenen Beitrags bleibt beim Empfänger.

Die zentrale UHCP-Einheit gibt dem registrierten Sprachadapter den Text und die für ihn bestimmten Betonungen, Pausen und Tempoangaben. Der registrierte Avatar-Adapter erhält die vorgesehenen Bewegungen und ihre Bezüge. Jeder Adapter übersetzt seinen Teil in das Eingabeformat seines Modells und sendet ihn dorthin. Die Ausgabemodelle setzen diese Vorgaben mit ihren jeweiligen Möglichkeiten um.

Für eine gemeinsame Wiedergabe lassen sich die Zeichenbereiche aus UHCP auf die tatsächlich erzeugte Audiospur abbilden. Wenn die Sprachausgabe „Schritt für Schritt“ langsamer spricht, verschiebt sich dessen Position auf der Audiospur. Der Zeichenbereich bleibt derselbe. Liefert die Sprachsynthese Wortpositionen in ihrem eigenen Format, übersetzt der Sprachadapter sie und ordnet sie dem UHCP-Text zu. Alternativ lassen sich die Positionen durch einen Abgleich mit der Audiospur bestimmen. Die Anwendung kann das Nicken dann für denselben Abschnitt einplanen.

## 4. Ein vollständiger Gesprächswechsel

Kim sagt „Ich weiß nicht, ob ich das schaffe.“ Im fiktiven Beispiel wird nach „nicht“ eine kurze Pause gemessen. Während „ob ich das schaffe“ blickt Kim nach unten.

### Eingang beim zentralen LLM

Der Adapter der Spracherkennung liefert den Kerntext, der Audioanalyse-Adapter die gemessene Pause und der Bildanalyse-Adapter die Blickrichtung. Die zentrale UHCP-Einheit fügt die Beiträge zur folgenden Nachricht zusammen. Die Pause liegt bei `anchor: 15`, direkt nach dem Komma und vor dem Leerzeichen. Der halboffene Bereich `[16, 35]` umfasst „ob ich das schaffe.“.

Dieses JSON-Beispiel steht unter der [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/).

```json
{
  "version": "0.3",
  "metadata": {
    "message_id": "m-01",
    "conversation_id": "dialog-1",
    "sender": { "id": "p-1", "name": "Kim" },
    "receiver": { "id": "a-1" },
    "language": "de",
    "communication_channels": ["audio", "video"]
  },
  "communication": {
    "verbal": {
      "text": "Ich weiß nicht, ob ich das schaffe.",
      "origin": {
        "kind": "observed",
        "source": { "type": "model", "id": "spracherkennung-1" }
      }
    },
    "annotations": [
      {
        "dimension": "temporal",
        "signal": "pause",
        "channel": "audio",
        "anchor": 15,
        "duration_ms": 350,
        "origin": {
          "kind": "measured",
          "source": { "type": "software", "id": "audioanalyse-1" }
        }
      },
      {
        "dimension": "nonverbal",
        "signal": "description",
        "channel": "video",
        "span": [16, 35],
        "value": "Blick nach unten",
        "origin": {
          "kind": "observed",
          "source": { "type": "model", "id": "bildanalyse-1" }
        }
      }
    ]
  }
}
```

### Antwort des zentralen LLM

Das Modell antwortet „Wir gehen das Schritt für Schritt durch.“ Es gibt eine leise Sprechweise für den ganzen Satz vor. Außerdem möchte es „Schritt für Schritt“ betonen und den Avatar im selben Abschnitt nicken lassen. Beide Signale teilen sich den Bereich `[14, 33]`.

Dieses JSON-Beispiel steht unter der [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/).

```json
{
  "version": "0.3",
  "metadata": {
    "message_id": "m-02",
    "conversation_id": "dialog-1",
    "reply_to": "m-01",
    "sender": { "id": "a-1" },
    "receiver": { "id": "p-1", "name": "Kim" },
    "language": "de",
    "communication_channels": ["audio", "video"]
  },
  "communication": {
    "verbal": {
      "text": "Wir gehen das Schritt für Schritt durch.",
      "origin": {
        "kind": "generated",
        "source": { "type": "model", "id": "dialogmodell-1" }
      }
    },
    "annotations": [
      {
        "dimension": "paraverbal",
        "signal": "description",
        "channel": "audio",
        "global": true,
        "value": "Leise sprechen",
        "origin": {
          "kind": "generated",
          "source": { "type": "model", "id": "dialogmodell-1" }
        }
      },
      {
        "dimension": "paraverbal",
        "signal": "emphasis",
        "channel": "audio",
        "span": [14, 33],
        "value": 0.65,
        "origin": {
          "kind": "generated",
          "source": { "type": "model", "id": "dialogmodell-1" }
        }
      },
      {
        "dimension": "nonverbal",
        "signal": "gesture",
        "channel": "video",
        "span": [14, 33],
        "value": "nod",
        "origin": {
          "kind": "generated",
          "source": { "type": "model", "id": "dialogmodell-1" }
        }
      }
    ]
  }
}
```

Die zentrale UHCP-Einheit teilt dem Sprachadapter den Kerntext, „Leise sprechen“ und die Betonung zu. Der Sprachadapter übersetzt diesen Teil für die Sprachsynthese. Die Betonungsstärke `0.65` ist ein relativer Sollwert. Der Avatar-Adapter erhält `nod` mit dem zugehörigen Textbezug und übersetzt diesen Teil für das Avatar-Modell. Falls die Sprachsynthese nur die globale Lautstärke steuern kann, übergibt der Sprachadapter die umsetzbare Vorgabe und meldet der Anwendung, dass die Betonung an der angegebenen Textstelle entfällt.

## 5. Was sich an einer Umsetzung prüfen lässt

- **Erfassung:** Entsprechen Wortlaut, Pausen und visuelle Befunde der Aufnahme? Sind bekannte Lücken dem betroffenen Kanal und nach Möglichkeit einem Textabschnitt zugeordnet?
- **Zentrale UHCP-Einheit:** Enthält die Nachricht an das LLM die zusammengehörigen Beiträge der Adapter? Erhält jeder registrierte Adapter bei der Antwort die für ihn vorgesehenen Felder und Bezüge?
- **Adapter:** Akzeptiert jedes Modell die übersetzte Eingabe? Entsprechen die zurückübersetzten UHCP-Angaben den Modellbefunden und ihren Einheiten, Quellen und Textbezügen?
- **Antwort:** Entspricht das erzeugte JSON der Spezifikation? Treffen die Zeichenbereiche die beabsichtigten Wörter? Sind die gewählten Ausdruckssignale mit den angeschlossenen Ausgabemodellen umsetzbar?
- **Wiedergabe:** Ist die beabsichtigte Betonung hörbar und erscheint das Nicken während der passenden Worte? Bleibt diese Zuordnung auch bei verändertem Sprechtempo erhalten?

Die Schemaprüfung zeigt, ob die Nachrichten strukturell gültig sind. Wie viel vom ursprünglichen Gespräch erhalten bleibt und wie stimmig die Antwort wirkt, lässt sich an der Aufnahme und an der tatsächlichen Wiedergabe beurteilen.

## Lizenz

Der Text dieses Dokuments steht unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Die gekennzeichneten JSON-Blöcke stehen unter [MPL 2.0](https://www.mozilla.org/MPL/2.0/). Für die Namensnennung verwende **Universal Human Cognition Project (UHCP)**.
