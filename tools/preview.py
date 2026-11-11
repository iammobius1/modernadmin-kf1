"""Local synthetic KF1 WebAdmin fixture. Never connects to a real game server.
SPDX-License-Identifier: GPL-3.0-only
"""
import argparse
import html
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
MAPS = ["KF-WestLondon", "KF-BioticsLab", "KF-Farm", "KF-Offices", "KF-Foundry"]
THEMES = {
    "ET_None": "KFMonstersCollection", "ET_SummerSideshow": "KFMonstersSummer",
    "ET_HillbillyHorror": "KFMonstersHalloween", "ET_TwistedChristmas": "KFMonstersXmas",
}


def fresh():
    return {"map": MAPS[0], "theme": "ET_None", "active": "KFMonstersCollection", "log": [], "writes": [], "denied": False, "unsupported": False}


class Handler(BaseHTTPRequestHandler):
    state = fresh()

    def reply(self, text, status=200, kind="text/html; charset=utf-8"):
        data = text.encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        self.handle_request({})

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length > 4096:
            self.reply("Too large", 413)
            return
        self.handle_request(parse_qs(self.rfile.read(length).decode()))

    def handle_request(self, form):
        path = urlsplit(self.path).path
        if path == "/__reset" and self.command == "POST":
            Handler.state = fresh()
            Handler.state["denied"] = form.get("denied") == ["1"]
            Handler.state["unsupported"] = form.get("unsupported") == ["1"]
            self.reply("Reset")
            return
        state = Handler.state
        if path == "/__state":
            self.reply(json.dumps(state), kind="application/json")
        elif path in ("/", "/ServerAdmin/", "/ServerAdmin/rootframe", "/ServerAdmin/rootframe.htm"):
            template = (ROOT / "dist/ServerAdmin/rootframe.htm").read_text(encoding="ascii")
            template = template.replace('<body>', '<body><div class="notice" style="margin:0;border-radius:0;text-align:center">LOCAL DEMO &middot; Synthetic data. No game server connection.</div>')
            self.reply(template)
        elif path == "/ServerAdmin/current_game":
            if state["unsupported"]:
                self.reply("<p>Access denied or unsupported page</p>")
            elif self.command == "POST":
                if form.get("SwitchMap") != ["Switch"] or form.get("MapSelect", [""])[0] not in MAPS:
                    self.reply("Invalid map", 400)
                    return
                state["writes"].append(form)
                state["map"] = form["MapSelect"][0]
                state["active"] = THEMES[state["theme"]]
                self.reply("<p>Map changing</p>")
            else:
                maps = "".join(f'<option value="{name}" {"selected" if name == state["map"] else ""}>{name}</option>' for name in MAPS)
                self.reply('''<!doctype html><title>Synthetic KF1 fixture</title>
                    <form method="post" action="current_game">
                    <select name="GameTypeSelect"><option value="KFmod.KFGameType" selected>Killing Floor</option></select>
                    <select name="MapSelect">''' + maps + '''</select><input name="SwitchMap" type="submit" value="Switch">
                    <table><tr><td>Player Name</td><td>KILLS</td><td>TEAM KILLS</td><td>DEATHS</td><td>SUICIDES</td></tr>
                    <tr><td>Demo Medic</td><td>142</td><td>0</td><td>1</td><td>0</td></tr>
                    <tr><td>&lt;img src=x onerror=alert(1)&gt;</td><td>83</td><td>0</td><td>2</td><td>0</td></tr></table></form>''')
        elif path == "/ServerAdmin/current_console" and self.command == "POST":
            if state["denied"]:
                self.reply("<p>Access denied</p>")
                return
            cmd = form.get("SendText", [""])[0]
            if cmd == "get KFMod.KFGameType SpecialEventType":
                state["log"].append("WebAdmin: " + state["theme"])
            elif cmd == "getall KFMod.KFGameType MonsterCollection":
                state["log"].append(f"WebAdmin: 0) KFGameType {state['map']}.KFGameType.MonsterCollection = Class'KFMod.{state['active']}'")
            elif cmd.startswith("set KFMod.KFGameType SpecialEventType ") and cmd.split()[-1] in THEMES:
                state["theme"] = cmd.split()[-1]
                state["writes"].append(form)
            else:
                self.reply("Unsupported fixture command", 400)
                return
            self.reply('<frameset><frame src="current_console_log"><frame src="current_console_send"></frameset>')
        elif path == "/ServerAdmin/current_console_log":
            self.reply("<html><body>" + "".join("&gt; " + html.escape(line) + "<br>" for line in state["log"][-25:]) + "</body></html>")
        elif path.startswith("/ServerAdmin/"):
            self.reply('<p>Original page placeholder in this synthetic demo. <a href="./">Back</a></p>')
        else:
            self.reply("Not found", 404)

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    print(f"Synthetic preview: http://127.0.0.1:{args.port}/ServerAdmin/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
