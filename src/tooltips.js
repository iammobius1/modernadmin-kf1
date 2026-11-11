/* SPDX-License-Identifier: GPL-3.0-only */
(() => {
  'use strict';
  const byId={
    refresh:'Refresh session values and the visible player list or console output. Player selections require confirmation before being discarded.',
    'restart-level':'Restart the current level through the stock handler after confirmation; connected players are affected.',
    'read-diagnostics':'Run eleven read-only console queries. Replies also appear in the shared WebAdmin console buffer.',
    'change-map':'Review the staged game type, map and optional seasonal setting, then confirm one session load.',
    'confirm-map':'Apply the staged settings and load the selected session now. All players are affected.',
    'read-theme':'Read configured next-map appearance and active monster collection; does not change either.',
    'console-refresh':'Fetch the game\'s recent shared console buffer without sending a command.',
    'console-mode':'Choose a chat announcement or a console command. This choice is remembered for this address in this browser.',
    'console-output-mode':'Filter displayed replies only. Hiding WebAdmin replies also hides command errors and diagnostic results.',
    'console-format':'Readable mode explains recognized values and keeps unknown output unchanged. Raw mode preserves the original text.',
    'command-preset':'Insert a command into the input without executing it. Review its description before sending.',
    'auto-refresh':'Refresh in the background at this interval; pauses for edits, hidden tabs and confirmations.',
    'export-history':'Download locally recorded activity and match observations as JSON; does not query the server.',
    'clear-history':'Clear history stored by this browser for this WebAdmin address.',
    'apply-colors':'Apply and remember these colors locally if they pass the readability checks.',
    'art-poster':'Path to a JPEG, GIF or BMP under this server\'s /images/ directory; no external images are loaded.'
  };
  const byName={SetMinPlayers:'Save only the minimum-player bot-fill target; does not submit player moderation selections.',Kick:'Apply the selected Kick, Session ban and Ban actions to the checked players.',kickban:'Apply only the selected player moderation actions.',
    addbotnum:'Apply the selected bot quantity action. Bot changes can affect perk progression.',selectbots:'Apply the individual bot selections. Bot changes can affect perk progression.',
    setmutes:'Save the selected mutators for a session load. Eligibility depends on the mutators selected.',GameTypeSet:'Open settings for this game type; does not load another game.',
    Refresh:'Read the latest values without applying edits.',View:'Load the selected rotation for editing; does not activate it.',Save:'Save this form\'s settings using the stock server handler.',Use:'Save and activate the selected map rotation for future map cycling.',New:'Create a new entry using the current form values.',Delete:'Delete this entry from the server after confirmation.',
    Update:'Update this policy or voting entry with the values in its row.',mod:'Save this administrator account and its privileges.',addnew:'Create this administrator account.',submit:'Save the selected memberships or privileges.'};
  function scan(){for(const c of document.querySelectorAll('button,input[type=submit],input[type=reset],select,input[type=checkbox]')){
    if(c.title){if(!c.hasAttribute('aria-description'))c.setAttribute('aria-description',c.title);continue;}
    let hint=byId[c.id]||byName[c.name];
    if(!hint&&/^(Kick|Ban|Session)\d+$/i.test(c.name))hint=c.name.startsWith('Kick')?'Select this player for disconnection. Apply player actions to submit.':c.name.startsWith('Session')?'Select this player for a session ban. Apply player actions to submit.':'Select this player for a persistent ban. Apply player actions to submit.';
    if(!hint&&c.closest('#console-form')&&c.type==='submit')hint='Send the input using the selected chat or command mode. Commands require confirmation.';
    if(!hint&&c.closest('#artwork-form')&&c.type==='submit')hint='Apply and remember these artwork choices on this browser.';
    if(!hint&&c.value==='cancel')hint='Close this confirmation without loading another session.';
    if(!hint&&c.type==='reset')hint='Reset this form to its loaded values; does not change the server.';
    if(!hint&&c.textContent.startsWith('Discard queued edits'))hint='Restore the rotation loaded into this page; sends no request to the server.';
    if(!hint&&c.matches('button,input[type=submit]'))hint='Submit '+(c.value||c.textContent).trim()+' for this section using the existing server handler.';
    if(hint){c.title=hint;c.setAttribute('aria-description',hint);}
  }}
  scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
