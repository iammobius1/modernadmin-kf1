# Map rotations

The game-type selector chooses the configuration context. The labeled section navigation beneath
it selects Maps, Game, Chat, voting and other categories supplied by that server. An underline
marks the active section; the available categories depend on the stock handler and privileges.

| Action | Effect |
| --- | --- |
| Load | Open the selected saved rotation for editing; no activation or map travel. |
| Save | Persist working maps, order and name to the selected rotation. |
| Use | Save and activate this rotation for future cycling; no immediate map travel. |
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

Drops request the same stock action as the arrows, once, after confirmation. They do not reload
the game. Selection alone sends nothing. These operations edit the server's working list;
Save/Use persist it. A failed request is never automatically replayed: reload the view and
inspect the resulting list first. The server decides additions/order, including where newly
added maps land. Concurrent administrators share the stock handler's state.

Behavior was checked against
[xWebQueryDefaults](https://github.com/InsultingPros/KillingFloor/blob/main/XWebAdmin/Classes/xWebQueryDefaults.uc).
