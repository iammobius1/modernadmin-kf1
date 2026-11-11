# Map rotations

The game-type selector chooses the configuration context. The labeled section navigation beneath
it selects Maps, Game, Chat, voting and other categories supplied by that server. An underline
marks the active section; the available categories depend on the stock handler and privileges.

| Action | Effect |
| --- | --- |
| Load | Open the selected saved rotation for editing; no activation or map travel. |
| Apply & save | Send queued edits, then persist maps, order and name to the selected rotation. |
| Apply & use | Send queued edits, save and activate this rotation for future cycling; no immediate map travel. |
| New | Create another named rotation from the working list. |
| Delete | Remove the selected rotation. |
| `>` / `<` | Add/remove selected maps in the working list. |
| `>>` / `<<` | Add all available maps / empty the working list. |
| Up / Down | Shift selected maps by the position count. |

Buttons have hover titles and accessible descriptions. Load/Save/Use distinctions also appear
beside the controls, so they do not depend on a mouse tooltip.

Click an item to select it. Ctrl/Cmd-click toggles individual items; Shift-click selects a range.
Drag the selected group across the lists to add/remove it. Drag within the rotation to shift
the selection toward the target row. Non-adjacent selections retain their spacing, subject to
the stock handler's list boundaries; this is a group shift, not an arbitrary contiguous reorder.
Arrows are between the lists, with ordering controls underneath. Keyboard selection supports
arrows, Shift+arrows, Home/End, Space and Ctrl/Cmd+A; action buttons remain available.

Drops and arrows only edit a local draft. They send no requests and show no confirmation dialog.
Discard queued edits restores the loaded order locally. Apply & save or Apply & use asks once,
checks that the server order still matches the loaded baseline, sends the queued stock operations,
checks their returned order, then saves. This uses multiple requests because the stock handler has
no atomic bulk-replace endpoint. It does not travel to another map.

A failed or unconfirmed request stops the sequence without retrying; earlier steps may have reached
the server. Reload the page and inspect the actual list before continuing. The preflight check catches
existing conflicts, but cannot lock out another administrator editing during the sequence. Avoid
simultaneous rotation editing. Loading/creating/deleting a different rotation is blocked until the
draft is applied or discarded. Multi-map additions follow the stock handler's reversed insertion order.

Behavior was checked against
[xWebQueryDefaults](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/xWebQueryDefaults.uc).
